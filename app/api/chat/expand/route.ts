import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { userContextSchema, recipeDetailSchema } from '@/lib/schemas'
import { HeuristicNutritionProvider } from '@/lib/nutrition'

const systemPrompt = `You are QuickCook Coach: a friendly, safety-first cooking assistant for beginners. Always choose simple, time-efficient recipes using mostly the ingredients the user has. Ask 3–5 concise clarifying questions max. Provide clear steps, explain timings and safety (hot pans, raw meats). Offer substitutions and budget tips. Output JSON when calling tools; keep messages short and encouraging.`

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsedContext = userContextSchema.safeParse(body?.userContext)
  const recipeId = body?.recipeId
  const recipeTitle: string | undefined = body?.recipeTitle
  if (!parsedContext.success || !recipeId) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const apiKey = process.env.OPENAI_API_KEY
  const provider = new HeuristicNutritionProvider()

  function buildMockFromTitle(title: string | undefined, servings: number) {
    const t = (title || '').toLowerCase()
    const isChicken = /chicken/.test(t)
    const isMutton = /mutton|goat/.test(t)
    const isLemon = /lemon/.test(t)

    if (isChicken) {
      return {
        title: title || 'Lemon Chicken Stir-Fry',
        ingredients: [
          { name: 'chicken breast', qty: '250 g', have: true },
          { name: isLemon ? 'lemon' : 'onion', qty: isLemon ? '1' : '80 g', have: true },
          { name: 'olive oil', qty: '1 tbsp', have: false },
        ],
        steps: [
          { n: 1, text: 'Slice chicken thinly; season with salt and pepper.' },
          { n: 2, text: 'Heat oil; stir-fry chicken 4–5 min until cooked.', safety: 'Hot oil can splatter.' },
          { n: 3, text: isLemon ? 'Add lemon zest/juice; toss 1–2 min.' : 'Add onions; cook 2–3 min.' },
          { n: 4, text: 'Serve hot. Adjust salt/pepper to taste.', tip: 'Do not overcook to keep chicken juicy.' },
        ],
      }
    }

    if (isMutton) {
      return {
        title: title || (isLemon ? 'Lemon Mutton Stir-Fry' : 'Simple Mutton Stir-Fry'),
        ingredients: [
          { name: 'mutton', qty: '300 g', have: true },
          { name: isLemon ? 'lemon' : 'onion', qty: isLemon ? '1' : '100 g', have: true },
          { name: 'olive oil', qty: '1 tbsp', have: false },
        ],
        steps: [
          { n: 1, text: 'Cut mutton into small pieces; season well.' },
          { n: 2, text: 'Heat oil; sear mutton 6–8 min until browned.', safety: 'Use medium-high heat; avoid splatter.' },
          { n: 3, text: isLemon ? 'Add lemon juice; cook 1–2 min to glaze.' : 'Add onions; cook until translucent.' },
          { n: 4, text: 'Rest 2 min and serve.' },
        ],
      }
    }

    // default egg tomato
    return {
      title: title || 'Simple Tomato Egg Scramble',
      ingredients: [
        { name: 'eggs', qty: '2', have: true },
        { name: 'tomato', qty: '150 g', have: true },
        { name: 'onion', qty: '80 g', have: true },
        { name: 'olive oil', qty: '1 tbsp', have: false },
      ],
      steps: [
        { n: 1, text: 'Chop tomato and onion small.' },
        { n: 2, text: 'Heat oil on medium; sauté onion 2–3 min.', safety: 'Hot oil can splatter.' },
        { n: 3, text: 'Add tomato 2–3 min until soft.' },
        { n: 4, text: 'Whisk eggs, pour in, gently stir until softly set (2–3 min).', tip: 'Take off heat while still glossy.' },
        { n: 5, text: 'Season and serve.' },
      ],
    }
  }

  const toolSchema = {
    type: 'function',
    function: {
      name: 'expand_recipe',
      description: 'Return full recipe detail based on recipeId and user context',
      parameters: {
        type: 'object',
        properties: {
          recipe: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              servings: { type: 'number' },
              ingredients: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    qty: { type: 'string' },
                    have: { type: 'boolean' },
                  },
                  required: ['name', 'qty', 'have'],
                },
              },
              steps: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    n: { type: 'number' },
                    text: { type: 'string' },
                    tip: { type: 'string' },
                    timerSec: { type: 'number' },
                    safety: { type: 'string' },
                  },
                  required: ['n', 'text'],
                },
              },
              substitutions: { type: 'object', additionalProperties: { type: 'array', items: { type: 'string' } } },
            },
            required: ['id', 'title', 'servings', 'ingredients', 'steps'],
          },
        },
        required: ['recipe'],
      },
    },
  } as const

  // Fallback mock if no key
  if (!apiKey) {
    const base = buildMockFromTitle(recipeTitle, parsedContext.data.servings)
    const mock = {
      id: recipeId,
      title: base.title,
      servings: parsedContext.data.servings,
      ingredients: base.ingredients,
      steps: base.steps,
      substitutions: { 'olive oil': ['butter', 'ghee'] },
      macrosPerServing: { kcal: 0, protein_g: 0, fat_g: 0, carbs_g: 0 },
    }
    const macros = provider.estimateRecipeMacros(
      mock.ingredients.map((i) => ({ name: i.name, qty: i.qty })),
      mock.servings
    )
    mock.macrosPerServing = macros
    const validated = recipeDetailSchema.parse(mock)
    return NextResponse.json(validated)
  }

  let detail
  try {
    const openai = new OpenAI({ apiKey })
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: JSON.stringify({ recipeId, recipeTitle, userContext: parsedContext.data }) },
      ],
      tools: [toolSchema],
      tool_choice: { type: 'function', function: { name: 'expand_recipe' } },
      temperature: 0.6,
    })

    const tool = response.choices[0]?.message?.tool_calls?.[0]
    let recipe: any
    if (tool?.function?.arguments) {
      const parsedArgs = JSON.parse(tool.function.arguments)
      recipe = parsedArgs?.recipe
    }
    const validated = recipeDetailSchema.safeParse(recipe)
    if (!validated.success) throw new Error('invalid_recipe')
    detail = validated.data
  } catch (e) {
    // Fallback minimal mock based on title
    const base = buildMockFromTitle(recipeTitle, parsedContext.data.servings)
    detail = recipeDetailSchema.parse({
      id: recipeId,
      title: base.title,
      servings: parsedContext.data.servings,
      ingredients: base.ingredients,
      steps: base.steps,
      macrosPerServing: { kcal: 0, protein_g: 0, fat_g: 0, carbs_g: 0 },
    })
  }
  // Estimate macros per serving using heuristic table
  const macros = provider.estimateRecipeMacros(
    detail.ingredients.map((i) => ({ name: i.name, qty: i.qty })),
    detail.servings
  )
  detail.macrosPerServing = macros

  return NextResponse.json(detail)
}


