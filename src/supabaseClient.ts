import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://supabase.co'

const supabaseKey = 'sb_publishable_1sKLe12SmZhjAEd-rYouKw_2Rm7TDI4'

export const supabase = createClient(supabaseUrl, supabaseKey)
