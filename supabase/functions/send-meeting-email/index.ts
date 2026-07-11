import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type MeetingRow = {
  id: string
  title: string
  description: string | null
  starts_at: string | null
  meet_link: string | null
  recipient_label: string | null
}

type Recipient = {
  email: string
  name: string
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function formatWhen(value: string | null): string {
  if (!value) return 'the scheduled time'
  return new Date(value).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Karachi',
  })
}

function meetingEmailHtml(meeting: MeetingRow, recipientName: string) {
  const description = meeting.description?.trim()
  const link = meeting.meet_link ?? '#'
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
      <h2 style="margin:0 0 12px">AdVentures meeting scheduled</h2>
      <p>Assalamualaikum ${recipientName},</p>
      <p>You have a meeting scheduled in Mission Control.</p>
      <div style="padding:16px;border:1px solid #e2e8f0;border-radius:8px;margin:16px 0">
        <p style="margin:0 0 8px"><strong>${meeting.title}</strong></p>
        <p style="margin:0 0 8px">When: ${formatWhen(meeting.starts_at)}</p>
        ${description ? `<p style="margin:0 0 8px">${description}</p>` : ''}
        <p style="margin:0">Recipients: ${meeting.recipient_label ?? 'Selected interns'}</p>
      </div>
      <p>
        <a href="${link}" style="display:inline-block;background:#14b8a6;color:#ffffff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700">
          Join meeting
        </a>
      </p>
      <p style="font-size:12px;color:#64748b">This email was sent automatically by AdVentures Mission Control.</p>
    </div>
  `
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const resendApiKey = Deno.env.get('RESEND_API_KEY')
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') ?? 'AdVentures Mission Control <onboarding@resend.dev>'

    if (!supabaseUrl || !serviceRoleKey || !resendApiKey) {
      return jsonResponse({ error: 'Missing Supabase or Resend secrets.' }, 500)
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse({ error: 'Missing authorization header.' }, 401)

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const admin = createClient(supabaseUrl, serviceRoleKey)

    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) return jsonResponse({ error: 'Unauthorized.' }, 401)

    const { data: roles } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id)

    const isStaff = (roles ?? []).some((row) =>
      ['super_admin', 'coordinator', 'track_lead', 'trainer'].includes(row.role),
    )
    if (!isStaff) return jsonResponse({ error: 'Forbidden.' }, 403)

    const { meetingId } = await req.json()
    if (!meetingId) return jsonResponse({ error: 'meetingId is required.' }, 400)

    const { data: meeting, error: meetingError } = await admin
      .from('meetings')
      .select('id, title, description, starts_at, meet_link, recipient_label')
      .eq('id', meetingId)
      .single()

    if (meetingError || !meeting) return jsonResponse({ error: 'Meeting not found.' }, 404)

    const { data: attendees, error: attendeeError } = await admin
      .from('meeting_attendees')
      .select('interns(full_name, email, profiles(email))')
      .eq('meeting_id', meetingId)

    if (attendeeError) return jsonResponse({ error: attendeeError.message }, 500)

    const recipients: Recipient[] = ((attendees ?? []) as unknown as {
      interns: { full_name: string; email: string | null; profiles: { email: string } | null } | null
    }[])
      .map((row) => ({
        name: row.interns?.full_name ?? 'Intern',
        email: row.interns?.email ?? row.interns?.profiles?.email ?? '',
      }))
      .filter((recipient) => recipient.email.includes('@'))

    if (recipients.length === 0) {
      return jsonResponse({ sent: 0, failed: 0, message: 'No recipient emails found.' })
    }

    const results = await Promise.allSettled(
      recipients.map(async (recipient) => {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: recipient.email,
            subject: `Meeting scheduled: ${meeting.title}`,
            html: meetingEmailHtml(meeting as MeetingRow, recipient.name),
          }),
        })

        const result = await response.json()
        await admin.from('meeting_email_deliveries').insert({
          meeting_id: meetingId,
          recipient_email: recipient.email,
          recipient_name: recipient.name,
          provider_message_id: response.ok ? result.id : null,
          status: response.ok ? 'sent' : 'failed',
          error_message: response.ok ? null : JSON.stringify(result),
        })

        if (!response.ok) throw new Error(JSON.stringify(result))
        return result
      }),
    )

    return jsonResponse({
      sent: results.filter((result) => result.status === 'fulfilled').length,
      failed: results.filter((result) => result.status === 'rejected').length,
    })
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Unknown error' }, 500)
  }
})
