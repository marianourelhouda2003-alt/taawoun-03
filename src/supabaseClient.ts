import { createClient } from '@supabase/supabase-js'
const supabaseUrl = ['https://', 'lyxleohygcwmfbqovhqn', '.supabase.co'].join('')



const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx5eGxlb2h5Z2N3bWZicW92aHFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3MDQ3NTksImV4cCI6MjExMzI4MDc1OX0.V4oadciBYjwpol0XDNpBFXhPrCV3qkhWYLRMgq3UQWk'

export const supabase = createClient(supabaseUrl, supabaseKey)
