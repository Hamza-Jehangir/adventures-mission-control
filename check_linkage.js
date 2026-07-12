import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const env = fs.readFileSync('.env.local', 'utf-8')
const envMap = Object.fromEntries(
  env.split('\n').filter(Boolean).filter(l => l.includes('=')).map(line => {
    const idx = line.indexOf('=')
    return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()]
  })
)

const supabaseUrl = envMap['VITE_SUPABASE_URL']
const supabaseKey = envMap['VITE_SUPABASE_ANON_KEY']
const supabase = createClient(supabaseUrl, supabaseKey)

// Sign in as Asad to check what his interns row looks like
async function check() {
  // Use service role key if available, else anon
  console.log('URL:', supabaseUrl)
  
  // Check profiles and user_roles via RPC / direct query
  const { data: profiles, error: e1 } = await supabase
    .from('profiles')
    .select('id, email, full_name, status')
  console.log('\n--- PROFILES ---')
  console.log(e1 || profiles)

  const { data: roles, error: e2 } = await supabase
    .from('user_roles')
    .select('user_id, role')
  console.log('\n--- USER ROLES ---')
  console.log(e2 || roles)

  const { data: interns, error: e3 } = await supabase
    .from('interns')
    .select('id, user_id, full_name, email')
  console.log('\n--- INTERNS ---')
  console.log(e3 || interns)
}

check()
