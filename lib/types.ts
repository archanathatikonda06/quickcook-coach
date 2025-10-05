export type CookingLevel = 'beginner' | 'basic' | 'comfortable'

export type UserContext = {
  cookingLevel: CookingLevel
  minutes: 10 | 20 | 30 | 45 | 60
  ingredients: string[]
  dietTags: string[]
  appliances: string[]
  servings: number
}

export type Macros = {
  kcal: number
  protein_g: number
  fat_g: number
  carbs_g: number
}

export type RecipeSummary = {
  id: string
  title: string
  totalMinutes: number
  difficulty: 'easy' | 'medium'
  keyIngredients: string[]
  summary: string
  macros: Macros
  imageUrl?: string
}

export type RecipeDetail = {
  id: string
  title: string
  servings: number
  ingredients: Array<{ name: string; qty: string; have: boolean }>
  steps: Array<{
    n: number
    text: string
    tip?: string
    timerSec?: number
    safety?: string
  }>
  substitutions?: Record<string, string[]>
  macrosPerServing: Macros
}

export type SessionRecord = {
  sessionId: string
  userContext: UserContext
  createdAt: string
  lastActionAt: string
}

export type FeedbackRecord = {
  feedbackId: string
  sessionId: string
  rating: 1 | 2 | 3 | 4 | 5
  text: string
  email?: string
  createdAt: string
}


