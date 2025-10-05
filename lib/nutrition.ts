import { Macros } from './types'

export interface NutritionProvider {
  estimateRecipeMacros(ingredients: Array<{ name: string; qty: string }>, servings: number): Macros
}

type MacroPerUnit = { protein_g: number; fat_g: number; carbs_g: number; kcal: number }

// Basic heuristic map. Units noted in comments.
const HEURISTIC_TABLE: Record<string, MacroPerUnit & { unit: '100g' | 'per_egg' | 'tbsp' } > = {
  'chicken breast': { protein_g: 31, fat_g: 3, carbs_g: 0, kcal: 165, unit: '100g' },
  'egg': { protein_g: 6, fat_g: 5, carbs_g: 0, kcal: 70, unit: 'per_egg' },
  'eggs': { protein_g: 6, fat_g: 5, carbs_g: 0, kcal: 70, unit: 'per_egg' },
  'canned beans': { protein_g: 7, fat_g: 0.5, carbs_g: 20, kcal: 120, unit: '100g' },
  'tofu': { protein_g: 8, fat_g: 5, carbs_g: 2, kcal: 95, unit: '100g' },
  'rice (cooked)': { protein_g: 2, fat_g: 0.3, carbs_g: 28, kcal: 130, unit: '100g' },
  'pasta (cooked)': { protein_g: 5, fat_g: 1, carbs_g: 31, kcal: 158, unit: '100g' },
  'potato (boiled)': { protein_g: 2, fat_g: 0.1, carbs_g: 20, kcal: 87, unit: '100g' },
  'olive oil': { protein_g: 0, fat_g: 14, carbs_g: 0, kcal: 119, unit: 'tbsp' },
  'onion': { protein_g: 1, fat_g: 0.1, carbs_g: 9, kcal: 40, unit: '100g' },
  'tomato': { protein_g: 1, fat_g: 0.2, carbs_g: 4, kcal: 18, unit: '100g' },
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

function parseQtyToUnits(name: string, qty: string): number {
  const n = normalizeName(name)
  const entry = HEURISTIC_TABLE[n]
  if (!entry) return 0
  const q = qty.toLowerCase()
  if (entry.unit === '100g') {
    const m = q.match(/(\d+(?:\.\d+)?)\s*(g|gram|grams|100g|kg)/)
    if (m) {
      const value = parseFloat(m[1])
      const unit = m[2]
      if (unit === 'kg') return (value * 1000) / 100
      if (unit === 'g' || unit === 'gram' || unit === 'grams') return value / 100
      return 1 // default if ambiguous like "100g"
    }
    // fallback: assume 100g
    return 1
  }
  if (entry.unit === 'per_egg') {
    const m = q.match(/(\d+)/)
    return m ? parseInt(m[1], 10) : 1
  }
  if (entry.unit === 'tbsp') {
    const m = q.match(/(\d+(?:\.\d+)?)\s*(tbsp|tablespoon|tablespoons)/)
    return m ? parseFloat(m[1]) : 1
  }
  return 0
}

export class HeuristicNutritionProvider implements NutritionProvider {
  estimateRecipeMacros(
    ingredients: Array<{ name: string; qty: string }>,
    servings: number
  ): Macros {
    let totalProtein = 0
    let totalFat = 0
    let totalCarbs = 0
    let totalKcal = 0

    for (const item of ingredients) {
      const key = normalizeName(item.name)
      const entry = HEURISTIC_TABLE[key]
      if (!entry) continue
      const units = parseQtyToUnits(key, item.qty)
      totalProtein += entry.protein_g * units
      totalFat += entry.fat_g * units
      totalCarbs += entry.carbs_g * units
      totalKcal += entry.kcal * units
    }

    const divisor = Math.max(1, servings)
    return {
      kcal: Math.round(totalKcal / divisor),
      protein_g: Math.round(totalProtein / divisor),
      fat_g: Math.round(totalFat / divisor),
      carbs_g: Math.round(totalCarbs / divisor),
    }
  }
}


