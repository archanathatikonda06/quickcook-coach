import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { userContextSchema, recipeSummarySchema } from '@/lib/schemas'

const systemPrompt = `You are QuickCook Coach: a friendly, safety-first cooking assistant for beginners. Always choose simple, time-efficient recipes using mostly the ingredients the user has. Ask 3–5 concise clarifying questions max. Provide clear steps, explain timings and safety (hot pans, raw meats). Offer substitutions and budget tips. Output JSON when calling tools; keep messages short and encouraging.`

function getOrigin(req: NextRequest): string {
  const host = req.headers.get('host') || 'localhost:3000'
  const proto = req.headers.get('x-forwarded-proto') || 'http'
  return `${proto}://${host}`
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = userContextSchema.safeParse(body?.userContext)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid userContext' }, { status: 400 })

  const apiKey = process.env.OPENAI_API_KEY
  const userContext = parsed.data

  const toolSchema = {
    type: 'function',
    function: {
      name: 'propose_recipes',
      description: 'Return 3-5 recipe summaries based on user context',
      parameters: {
        type: 'object',
        properties: {
          recipes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                totalMinutes: { type: 'number' },
                difficulty: { type: 'string', enum: ['easy', 'medium'] },
                keyIngredients: { type: 'array', items: { type: 'string' } },
                summary: { type: 'string' },
                macros: {
                  type: 'object',
                  properties: {
                    kcal: { type: 'number' },
                    protein_g: { type: 'number' },
                    fat_g: { type: 'number' },
                    carbs_g: { type: 'number' },
                  },
                  required: ['kcal', 'protein_g', 'fat_g', 'carbs_g'],
                },
              },
              required: ['id', 'title', 'totalMinutes', 'difficulty', 'keyIngredients', 'summary', 'macros'],
            },
            minItems: 3,
            maxItems: 5,
          },
        },
        required: ['recipes'],
      },
    },
  } as const

  // If no API key, return a deterministic local mock so the UI works
  if (!apiKey) {
    const base = [
      {
        id: 'mock-1',
        title: 'Simple Tomato Egg Scramble',
        totalMinutes: Math.min(20, userContext.minutes),
        difficulty: 'easy',
        keyIngredients: ['eggs', 'tomato', 'onion'],
        summary: 'Fluffy eggs with quick-sautéed tomato and onion.',
        macros: { kcal: 320, protein_g: 20, fat_g: 22, carbs_g: 10 },
      },
      {
        id: 'mock-2',
        title: 'Quick Onion Tomato Pasta',
        totalMinutes: Math.min(30, userContext.minutes + 10),
        difficulty: 'easy',
        keyIngredients: ['pasta (cooked)', 'tomato', 'onion'],
        summary: 'One-pan tomato-onion pasta for busy nights.',
        macros: { kcal: 450, protein_g: 14, fat_g: 12, carbs_g: 70 },
      },
      {
        id: 'mock-3',
        title: 'Stovetop Tomato Rice Bowl',
        totalMinutes: Math.min(30, userContext.minutes + 10),
        difficulty: 'easy',
        keyIngredients: ['rice (cooked)', 'tomato', 'onion'],
        summary: 'Comforting rice bowl with sautéed tomato and onion.',
        macros: { kcal: 380, protein_g: 8, fat_g: 8, carbs_g: 70 },
      },
    ]
    const origin = getOrigin(req)
    const enriched = await Promise.all(
      base.map(async (r) => {
        try {
          const res = await fetch(`${origin}/api/image?q=${encodeURIComponent(r.title)}`)
          const data = await res.json()
          return { ...r, imageUrl: data?.url }
        } catch {
          return r
        }
      })
    )
    return NextResponse.json(enriched)
  }

  let val: any[] = []
  try {
    const openai = new OpenAI({ apiKey })
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: JSON.stringify({ userContext }) },
      ],
      tools: [toolSchema],
      tool_choice: { type: 'function', function: { name: 'propose_recipes' } },
      temperature: 0.6,
    })

  const tool = response.choices[0]?.message?.tool_calls?.[0]
    let recipes: any[] = []
    if (tool?.function?.arguments) {
      const parsedArgs = JSON.parse(tool.function.arguments)
    recipes = Array.isArray(parsedArgs?.recipes) ? parsedArgs.recipes : []
    // Ensure each recipe carries a stable id (fallback to title)
    recipes = recipes.map((r: any) => ({ ...r, id: r.id || r.title }))
    }
    val = recipes
      .map((r: any) => recipeSummarySchema.safeParse(r))
      .filter((r) => r.success)
      .map((r: any) => r.data)
  } catch (err) {
    // Fallback to mock on any OpenAI error
    val = [
      {
        id: 'mock-1',
        title: 'Simple Tomato Egg Scramble',
        totalMinutes: Math.min(20, userContext.minutes),
        difficulty: 'easy',
        keyIngredients: ['eggs', 'tomato', 'onion'],
        summary: 'Fluffy eggs with quick-sautéed tomato and onion.',
        macros: { kcal: 320, protein_g: 20, fat_g: 22, carbs_g: 10 },
      },
      {
        id: 'mock-2',
        title: 'Quick Onion Tomato Pasta',
        totalMinutes: Math.min(30, userContext.minutes + 10),
        difficulty: 'easy',
        keyIngredients: ['pasta (cooked)', 'tomato', 'onion'],
        summary: 'One-pan tomato-onion pasta for busy nights.',
        macros: { kcal: 450, protein_g: 14, fat_g: 12, carbs_g: 70 },
      },
    ]
  }

  // Enrich with image URLs via internal route
  const origin = getOrigin(req)
  const enriched = await Promise.all(
    val.map(async (r) => {
      try {
        const res = await fetch(`${origin}/api/image?q=${encodeURIComponent(r.title)}`)
        const data = await res.json()
        const proxied = data?.dataUrl || (data?.url ? `${origin}/api/image/proxy?url=${encodeURIComponent(data.url)}` : undefined)
        // Pass through title as recipeId for expand when no real id is provided
        return { ...r, id: r.id || r.title, imageUrl: proxied || r.imageUrl }
      } catch {
        return r
      }
    })
  )

  return NextResponse.json(enriched)
}


