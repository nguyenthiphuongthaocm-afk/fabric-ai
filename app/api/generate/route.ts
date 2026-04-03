import { NextRequest, NextResponse } from 'next/server'
import { generateFabricDescription } from '@/lib/gemini'
import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function POST(req: NextRequest) {
  try {
    const supabase = getSupabase()
    const body = await req.json()
    const { fabric_name, features } = body

    // Validate
    if (!fabric_name || typeof fabric_name !== 'string' || fabric_name.trim() === '') {
      return NextResponse.json({ error: 'fabric_name is required' }, { status: 400 })
    }
    if (!features || typeof features !== 'string' || features.trim() === '') {
      return NextResponse.json({ error: 'features must not be empty' }, { status: 400 })
    }

    // Check duplicate
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .ilike('fabric_name', fabric_name.trim())
      .limit(1)
      .single()

    if (existing) {
      return NextResponse.json({ error: `A product with fabric name "${fabric_name}" already exists` }, { status: 409 })
    }

    // Generate with OpenRouter
    const generated = await generateFabricDescription(fabric_name.trim(), features.trim())

    // Save to Supabase
    const { data, error: dbError } = await supabase
      .from('products')
      .insert({
        fabric_name: fabric_name.trim(),
        features: features.trim(),
        description: generated.description,
        seo_title: generated.seo_title,
        bullet_points: generated.bullet_points,
        tags: generated.tags,
      })
      .select()
      .single()

    if (dbError) {
      console.error('Supabase insert error:', dbError)
      return NextResponse.json({ error: 'Failed to save to database' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (err) {
    console.error('Generate error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
