const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'

const FIELD_MAP = {
  fullName: ['Full name', 'Name', 'Full Name'],
  email: ['Email', 'Email address', 'Email Address'],
  phone: ['Phone', 'Phone number', 'Contact'],
  track: ['Track', 'Department', 'Preferred track'],
}

function pickValue(namedValues, labels) {
  for (const label of labels) {
    const value = namedValues[label]?.[0]
    if (value) return value
  }
  return ''
}

function onFormSubmit(event) {
  const namedValues = event.namedValues || {}
  const payload = {}

  for (const key in namedValues) {
    payload[key] = namedValues[key]?.[0] || ''
  }

  const application = {
    full_name: pickValue(namedValues, FIELD_MAP.fullName),
    email: pickValue(namedValues, FIELD_MAP.email).toLowerCase(),
    phone: pickValue(namedValues, FIELD_MAP.phone) || null,
    track: pickValue(namedValues, FIELD_MAP.track) || null,
    status: 'pending',
    payload,
  }

  if (!application.full_name || !application.email) {
    throw new Error('Application requires full name and email fields.')
  }

  const response = UrlFetchApp.fetch(`${SUPABASE_URL}/rest/v1/applications`, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Prefer: 'return=minimal',
    },
    payload: JSON.stringify(application),
    muteHttpExceptions: true,
  })

  const status = response.getResponseCode()
  if (status < 200 || status >= 300) {
    throw new Error(`Supabase insert failed (${status}): ${response.getContentText()}`)
  }
}
