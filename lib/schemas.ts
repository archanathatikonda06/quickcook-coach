import { z } from 'zod'

export const cookingLevelSchema = z.enum(['beginner', 'basic', 'comfortable'])

export const userContextSchema = z.object({
  cookingLevel: cookingLevelSchema,
  minutes: z.union([
    z.literal(10),
    z.literal(20),
    z.literal(30),
    z.literal(45),
    z.literal(60),
  ]),
  ingredients: z.array(z.string()).default([]),
  dietTags: z.array(z.string()).default([]),
  appliances: z.array(z.string()).default([]),
  servings: z.number().int().min(1).max(6),
})

export const macrosSchema = z.object({
  kcal: z.number().nonnegative(),
  protein_g: z.number().nonnegative(),
  fat_g: z.number().nonnegative(),
  carbs_g: z.number().nonnegative(),
})

export const recipeSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  totalMinutes: z.number().int().positive(),
  difficulty: z.enum(['easy', 'medium']),
  keyIngredients: z.array(z.string()),
  summary: z.string(),
  macros: macrosSchema,
  imageUrl: z.string().url().optional(),
})

export const recipeDetailSchema = z.object({
  id: z.string(),
  title: z.string(),
  servings: z.number().int().min(1),
  ingredients: z.array(
    z.object({ name: z.string(), qty: z.string(), have: z.boolean() })
  ),
  steps: z.array(
    z.object({
      n: z.number().int().min(1),
      text: z.string(),
      tip: z.string().optional(),
      timerSec: z.number().int().positive().optional(),
      safety: z.string().optional(),
    })
  ),
  substitutions: z.record(z.array(z.string())).optional(),
  macrosPerServing: macrosSchema,
})

export const sessionRecordSchema = z.object({
  sessionId: z.string(),
  userContext: userContextSchema,
  createdAt: z.string(),
  lastActionAt: z.string(),
})

export const feedbackRecordSchema = z.object({
  feedbackId: z.string(),
  sessionId: z.string(),
  rating: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  text: z.string(),
  email: z.string().email().optional(),
  createdAt: z.string(),
})


