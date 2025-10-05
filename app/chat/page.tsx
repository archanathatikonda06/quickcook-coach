"use client"

import React, { useState, useEffect } from 'react'

type UserContext = {
  cookingLevel: 'beginner' | 'basic' | 'comfortable'
  minutes: 10 | 20 | 30 | 45 | 60
  ingredients: string[]
  dietTags: string[]
  appliances: string[]
  servings: number
}

type Macros = { kcal: number; protein_g: number; fat_g: number; carbs_g: number }
type RecipeSummary = {
  id: string
  title: string
  totalMinutes: number
  difficulty: 'easy' | 'medium'
  keyIngredients: string[]
  summary: string
  macros: Macros
  imageUrl?: string
}

type RecipeDetail = {
  id: string
  title: string
  servings: number
  ingredients: Array<{ name: string; qty: string; have: boolean }>
  steps: Array<{ n: number; text: string; tip?: string; timerSec?: number; safety?: string }>
  substitutions?: Record<string, string[]>
  macrosPerServing: Macros
}

export default function ChatPage() {
  const [level, setLevel] = useState<'beginner' | 'basic' | 'comfortable'>('beginner')
  const [minutes, setMinutes] = useState<10 | 20 | 30 | 45 | 60>(20)
  const [servings, setServings] = useState<number>(2)
  const [ingredientsText, setIngredientsText] = useState<string>('eggs, onion, tomato')
  const [dietTagsText, setDietTagsText] = useState<string>('')
  const [appliancesText, setAppliancesText] = useState<string>('stove')

  const [loading, setLoading] = useState(false)
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null)
  const [selected, setSelected] = useState<RecipeDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string>('')

  // Feedback state
  const [satisfied, setSatisfied] = useState<boolean | null>(null)
  const [rating, setRating] = useState<number>(5)
  const [feedbackText, setFeedbackText] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false)

  // Create anonymous session id
  useEffect(() => {
    const k = 'qcc_session_id'
    let id = localStorage.getItem(k)
    if (!id) {
      id = `sess_${Date.now()}_${Math.random().toString(36).slice(2,8)}`
      localStorage.setItem(k, id)
    }
    setSessionId(id)
  }, [])

  async function handlePropose() {
    setError(null)
    setSelected(null)
    setLoading(true)
    try {
      const userContext: UserContext = {
        cookingLevel: level,
        minutes,
        servings: Math.min(6, Math.max(1, Number(servings) || 2)) as any,
        ingredients: ingredientsText.split(',').map((s) => s.trim()).filter(Boolean),
        dietTags: dietTagsText.split(',').map((s) => s.trim()).filter(Boolean),
        appliances: appliancesText.split(',').map((s) => s.trim()).filter(Boolean),
      }
      const res = await fetch('/api/chat/propose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userContext }),
      })
      if (!res.ok) throw new Error('Failed to fetch recipes')
      const data = await res.json()
      setRecipes(data as RecipeSummary[])
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  async function handleViewSteps(recipeId: string, recipeTitle?: string) {
    if (!recipes) return
    setError(null)
    setLoading(true)
    try {
      const userContext: UserContext = {
        cookingLevel: level,
        minutes,
        servings: Math.min(6, Math.max(1, Number(servings) || 2)) as any,
        ingredients: ingredientsText.split(',').map((s) => s.trim()).filter(Boolean),
        dietTags: dietTagsText.split(',').map((s) => s.trim()).filter(Boolean),
        appliances: appliancesText.split(',').map((s) => s.trim()).filter(Boolean),
      }
      const res = await fetch('/api/chat/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipeId, recipeTitle, userContext }),
      })
      if (!res.ok) throw new Error('Failed to fetch recipe detail')
      const data = await res.json()
      setSelected(data as RecipeDetail)
    } catch (e: any) {
      setError(e?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  async function submitFeedback() {
    try {
      setLoading(true)
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: Math.min(5, Math.max(1, rating)),
          text: feedbackText || (satisfied ? 'Satisfied' : 'Not satisfied'),
          email: email || undefined,
          sessionId,
        }),
      })
      if (!res.ok) throw new Error('Failed to submit feedback')
      setFeedbackSubmitted(true)
    } catch (e: any) {
      setError(e?.message || 'Unable to submit feedback')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-xl border bg-gradient-to-br from-amber-50 to-white p-5">
        <h2 className="text-2xl font-semibold">Welcome to QuickCook Coach 👋</h2>
        <p className="mt-1 text-gray-700">We’ll keep it simple and tasty. Tell me what you have, and I’ll suggest quick recipes.</p>
      </div>

      <div className="mt-4 grid gap-3 rounded-lg border p-4">
        <div>
          <div className="text-sm font-medium">Quick picks: time</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[10,20,30,45,60].map((m) => (
              <button
                key={m}
                onClick={() => setMinutes(m as any)}
                className={`rounded-full border px-3 py-1 text-sm ${minutes===m? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
              >
                {m} min
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-sm font-medium">Cooking level</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              {v:'beginner', label:'Total beginner'},
              {v:'basic', label:'Some basics'},
              {v:'comfortable', label:'Comfortable'},
            ].map((opt) => (
              <button
                key={opt.v}
                onClick={() => setLevel(opt.v as any)}
                className={`rounded-full border px-3 py-1 text-sm ${level===opt.v? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-sm font-medium">Common ingredients</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['eggs','onion','tomato','chicken breast','rice (cooked)','pasta (cooked)','tofu','potato (boiled)','lemon'].map((ing) => (
              <button
                key={ing}
                onClick={() => setIngredientsText((prev) => {
                  const set = new Set(prev.split(',').map(s=>s.trim()).filter(Boolean))
                  set.add(ing)
                  return Array.from(set).join(', ')
                })}
                className="rounded-full border bg-white px-3 py-1 text-sm hover:bg-gray-50"
              >
                {ing}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-sm font-medium">Diet tags</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {['Vegan','Vegetarian','Halal','Kosher','Gluten-Free','Dairy-Free','High-Protein','Low-Carb'].map((tag) => (
              <button
                key={tag}
                onClick={() => setDietTagsText((prev) => {
                  const set = new Set(prev.split(',').map(s=>s.trim()).filter(Boolean))
                  if (set.has(tag)) { set.delete(tag) } else { set.add(tag) }
                  return Array.from(set).join(', ')
                })}
                className="rounded-full border bg-white px-3 py-1 text-sm hover:bg-gray-50"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-6 grid gap-4 rounded-lg border p-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Cooking level</label>
          <select
            className="mt-1 w-full rounded-md border p-2"
            value={level}
            onChange={(e) => setLevel(e.target.value as any)}
          >
            <option value="beginner">Total beginner</option>
            <option value="basic">Some basics</option>
            <option value="comfortable">Comfortable</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Available time (minutes)</label>
          <select
            className="mt-1 w-full rounded-md border p-2"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value) as any)}
          >
            {[10, 20, 30, 45, 60].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Servings</label>
          <input
            className="mt-1 w-full rounded-md border p-2"
            type="number"
            min={1}
            max={6}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium">Ingredients on hand (comma-separated)</label>
          <p className="mt-1 text-xs text-gray-500">e.g., eggs, onion, tomatoes</p>
          <input
            className="mt-1 w-full rounded-md border p-2"
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder="eggs, onion, tomato"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Diet tags (comma-separated)</label>
          <input
            className="mt-1 w-full rounded-md border p-2"
            value={dietTagsText}
            onChange={(e) => setDietTagsText(e.target.value)}
            placeholder="Vegan, Gluten-Free"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Appliances (comma-separated)</label>
          <input
            className="mt-1 w-full rounded-md border p-2"
            value={appliancesText}
            onChange={(e) => setAppliancesText(e.target.value)}
            placeholder="stove, oven"
          />
        </div>
        <div className="md:col-span-2">
          <div className="flex gap-3">
            <button
              className="mt-2 w-full rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-50"
              onClick={handlePropose}
              disabled={loading}
            >
              {loading ? 'Finding recipes…' : 'Use my ingredients'}
            </button>
            <button
              className="mt-2 hidden rounded-md border px-4 py-2 text-sm hover:bg-gray-50 md:inline-block"
              onClick={() => {
                setIngredientsText('chicken breast, lemon, onion')
                setLevel('beginner')
                setMinutes(20)
                setServings(2)
                setAppliancesText('stove')
              }}
            >
              Try chicken + lemon
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {recipes && !selected && (
        <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {recipes.map((r) => (
            <div key={r.id} className="overflow-hidden rounded-lg border">
              {r.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={r.imageUrl}
                  alt={r.title}
                  className="h-40 w-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              ) : null}
              <div className="p-4">
                <h3 className="text-lg font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{r.summary}</p>
                <div className="mt-2 text-xs text-gray-500">
                  <span>{r.totalMinutes} min</span>
                  <span className="mx-2">•</span>
                  <span>{r.difficulty}</span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="rounded bg-gray-100 px-2 py-1">{r.macros.kcal} kcal</span>
                  <span className="rounded bg-gray-100 px-2 py-1">P {r.macros.protein_g}g</span>
                  <span className="rounded bg-gray-100 px-2 py-1">F {r.macros.fat_g}g</span>
                  <span className="rounded bg-gray-100 px-2 py-1">C {r.macros.carbs_g}g</span>
                </div>
                <button
                  className="mt-4 w-full rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800"
                  onClick={() => handleViewSteps(r.id, r.title)}
                >
                  View steps
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {selected && (
        <section className="mt-8">
          <button className="mb-4 text-sm text-gray-600 hover:underline" onClick={() => setSelected(null)}>
            ← Back to options
          </button>
          <h3 className="text-xl font-semibold">{selected.title}</h3>
          <div className="mt-2 text-sm text-gray-600">Servings: {selected.servings}</div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="rounded bg-gray-100 px-2 py-1">{selected.macrosPerServing.kcal} kcal/serving</span>
            <span className="rounded bg-gray-100 px-2 py-1">P {selected.macrosPerServing.protein_g}g</span>
            <span className="rounded bg-gray-100 px-2 py-1">F {selected.macrosPerServing.fat_g}g</span>
            <span className="rounded bg-gray-100 px-2 py-1">C {selected.macrosPerServing.carbs_g}g</span>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="font-medium">Ingredients</h4>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {selected.ingredients.map((i, idx) => (
                  <li key={idx} className={i.have ? '' : 'font-semibold'}>
                    {i.qty} {i.name} {i.have ? '' : '(missing)'}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium">Steps</h4>
              <ol className="mt-2 list-decimal pl-5 text-sm">
                {selected.steps.map((s) => (
                  <li key={s.n} className="mb-2">
                    <div>{s.text}</div>
                    {s.tip && <div className="text-xs text-gray-600">Tip: {s.tip}</div>}
                    {s.safety && <div className="text-xs text-red-600">Safety: {s.safety}</div>}
                    {s.timerSec && <div className="text-xs text-gray-500">~{Math.round(s.timerSec/60)} min</div>}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Satisfaction + feedback */}
          <div className="mt-8 rounded-lg border p-4">
            {!feedbackSubmitted ? (
              <>
                <div className="text-sm font-medium">Did this recipe meet your needs?</div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setSatisfied(true)}
                    className={`rounded-md border px-3 py-1 text-sm ${satisfied===true? 'bg-green-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                  >
                    Satisfied
                  </button>
                  <button
                    onClick={() => setSatisfied(false)}
                    className={`rounded-md border px-3 py-1 text-sm ${satisfied===false? 'bg-red-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                  >
                    Not satisfied
                  </button>
                </div>

                <div className="mt-4 text-sm font-medium">Rate your experience</div>
                <div className="mt-2 flex gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRating(n)}
                      className={`h-8 w-8 rounded-full border text-sm ${rating>=n? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <label className="mt-4 block text-sm font-medium">Anything to share?</label>
                <textarea
                  className="mt-1 w-full rounded-md border p-2 text-sm"
                  rows={3}
                  value={feedbackText}
                  onChange={(e)=>setFeedbackText(e.target.value)}
                  placeholder="What worked well? What should be improved?"
                />

                <div className="mt-4 grid gap-2 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium">Email (optional)</label>
                    <input
                      className="mt-1 w-full rounded-md border p-2"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e)=>setEmail(e.target.value)}
                    />
                    <p className="mt-1 text-xs text-gray-500">We’ll email a copy or a short survey link.</p>
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={submitFeedback}
                      disabled={loading}
                      className="w-full rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {loading? 'Sending…' : 'Send feedback'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm">
                <div className="font-medium">Thanks! Your feedback helps me improve.</div>
                {email ? (
                  <p className="mt-1 text-gray-600">We’ll send a quick survey link to {email}.</p>
                ) : (
                  <p className="mt-1 text-gray-600">Appreciate it! You can share an email next time for a survey link.</p>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  )
}


