import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const env = fs.readFileSync('.env.local', 'utf-8')
const envMap = Object.fromEntries(env.split('\n').filter(Boolean).map(line => line.split('=')))

const supabaseUrl = envMap['VITE_SUPABASE_URL']
const supabaseKey = envMap['VITE_SUPABASE_ANON_KEY']

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
  console.log('--- INTERNS ---')
  const { data: interns, error: internsError } = await supabase.from('interns').select('*')
  console.log(internsError || interns)
}

check()
