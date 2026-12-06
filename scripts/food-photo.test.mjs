import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizePhotoMeal, normalizePhotoMealList, photoMealTotals, scalePhotoItem, alignPhotoRange } from '../utils/foodPhotoMeals.js'
import { foodCaloriesForRecord } from '../utils/healthCalories.js'

const image = 'data:image/jpeg;base64,/9j/2Q=='
const meal = { id: 'photo-test-1', title: 'Reis mit Hähnchen', items: [
  { name: 'Reis', g: 200, kcal: 260, protein: 5.2, carbs: 56, fat: .6, sugar: .2 },
  { name: 'Hähnchen', g: 100, kcal: 165, protein: 31, carbs: 0, fat: 3.6, sugar: 0 },
], kcalMin: 350, kcalMax: 550, confidence: 'low', assumptions: ['Gewicht und Ölmenge sind geschätzt.'], confirmed: true }

test('stored estimates require explicit confirmation and retain only allowed numerical/text fields', () => {
  const normalized = normalizePhotoMeal({ ...meal, image, description: 'private context', profile: { weight: 80 }, items: meal.items.map(item => ({ ...item, photo: image })) }, true)
  assert.equal(normalized.confirmed, true)
  assert.equal(JSON.stringify(normalized).includes('base64'), false)
  assert.equal('profile' in normalized, false)
  assert.equal('description' in normalized, false)
  assert.throws(() => normalizePhotoMeal({ ...meal, confirmed: false }, true))
  assert.throws(() => normalizePhotoMealList([{ ...meal, id: undefined }]))
  assert.throws(() => normalizePhotoMealList([meal, meal]))
})

test('nonfinite, negative, impossible macros and malformed calorie ranges cannot be confirmed', () => {
  for (const mutation of [{ g: 0 }, { g: .001 }, { kcal: -1 }, { protein: NaN }, { fat: Infinity }, { sugar: 100 }, { protein: 900 }]) {
    assert.throws(() => normalizePhotoMeal({ ...meal, items: [{ ...meal.items[0], ...mutation }] }))
  }
  assert.throws(() => normalizePhotoMeal({ ...meal, kcalMin: 600 }))
  assert.throws(() => normalizePhotoMeal({ ...meal, title: image }))
})

test('half portion and editable amounts consistently rescale nutrients and calorie interval', () => {
  const half = alignPhotoRange(meal, meal.items.map(item => scalePhotoItem(item, item.g / 2)))
  assert.equal(half.items[0].g, 100)
  assert.equal(half.items[0].carbs, 28)
  assert.equal(half.kcalMin, 175)
  assert.equal(half.kcalMax, 275)
  assert.equal(photoMealTotals([{ ...half, confirmed: true }]).kcal, 213)
  assert.equal(photoMealTotals([{ ...meal, confirmed: false }]).kcal, 0)
})

test('confirmed photo meals count once in stored nutrition records', () => {
  const record = { date: '2026-10-13', foods: [{ id: 'rice', g: 100 }], manual_kcal: 10, photo_meals: [meal] }
  const foods = [{ id: 'rice', kcalPer100g: 130, portionG: 100 }]
  assert.equal(foodCaloriesForRecord(record, foods).eatenKcal, 565)
  assert.equal(photoMealTotals([meal]).protein, 36.2)
  assert.equal(photoMealTotals([meal]).carbs, 56)
})
