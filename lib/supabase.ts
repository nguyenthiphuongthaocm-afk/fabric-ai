import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Product = {
  id: string
  fabric_name: string
  features: string
  description: string
  seo_title: string
  bullet_points: string[]
  tags: string[]
  created_at: string
}
