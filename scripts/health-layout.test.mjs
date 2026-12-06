import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL(`../app/admin/health/${file}`, import.meta.url), 'utf8')
const overview = read('HealthTodayOverview.jsx'), page = read('HealthPage.js')

test('daily summary precedes entry actions and the meal/activity ledger', () => {
  assert.ok(overview.indexOf('className={s.balance}') < overview.indexOf('className={s.actions}'))
  assert.ok(overview.indexOf('className={s.actions}') < overview.indexOf('className={s.ledger}'))
  assert.ok(page.includes('<HealthTodayOverview'))
  assert.ok(!page.includes('className={s.todayActionWeight}'))
})
test('German private nutrition layouts do not inherit the public Persian page direction', () => {
  assert.equal(page.match(/className=\{s.page\} dir="ltr" lang="de"/g)?.length, 2)
})
test('the overview uses real values, handles missing targets and preserves medication reminders', () => {
  for (const value of ['eatenKcal', 'Math.abs(kcalDelta)', 'Tagesziel nicht festgelegt', 'injectionDue', 'toggleInjection', 'photoMealTotals([meal]).kcal']) assert.ok(overview.includes(value))
})
test('long meal cards show a compact weight/count and keep the full title accessible', () => {
  assert.ok(overview.includes('title={meal.title}'))
  assert.ok(overview.includes('meal.items.length} Zutaten'))
  assert.ok(overview.includes('sum + Number(item.g || 0)'))
  assert.ok(read('HealthTodayOverview.module.css').includes('-webkit-line-clamp: 2'))
})
test('responsive surfaces use compact action grids', () => {
  const css = read('HealthTodayOverview.module.css')
  assert.ok(css.includes('grid-template-columns: repeat(2,minmax(0,1fr))'))
})
