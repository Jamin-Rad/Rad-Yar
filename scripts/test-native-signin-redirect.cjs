const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { transformSync } = require('esbuild')

const source = readFileSync(path.join(__dirname, '../app/sign-in/[[...sign-in]]/page.js'), 'utf8')
const code = transformSync(source, { loader: 'jsx', format: 'cjs', jsx: 'automatic' }).code
const native = '/api/ios-study/authorize?challenge=' + 'a'.repeat(64) + '&lang=de'

function render({ loaded = true, signedIn = true, target = native, referrer = '', rawSearch } = {}) {
  const replacements = []
  const effects = []
  const auth = { isLoaded: loaded, isSignedIn: signedIn }
  const active = []
  let createCalls = 0
  const context = {
    URL, URLSearchParams, console,
    window: { location: { origin: 'https://www.rad-yar.com', search: rawSearch ?? '?redirect_url=' + encodeURIComponent(target), replace: target => replacements.push(target) } },
    document: { referrer },
    module: { exports: {} },
    require: name => {
      if (name === 'react') return { useEffect: effect => effects.push(effect), useState: initial => [initial, () => {}] }
      if (name === '@clerk/nextjs') return {
        useAuth: () => auth,
        useSignIn: () => ({ isLoaded: true, signIn: { create: async () => { createCalls++; return { status: 'complete', createdSessionId: 'native-test-session' } } }, setActive: async value => active.push(value) }),
      }
      if (name === 'next/navigation') return { useRouter: () => ({ push: () => assert.fail('API resume must use document navigation'), back: () => {} }) }
      if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) }
      if (name === 'next/link') return { default: 'a' }
      if (name.endsWith('.module.css')) return {}
      throw new Error('Unexpected dependency ' + name)
    },
  }
  vm.runInNewContext(code, context)
  const tree = context.module.exports.default()
  effects.forEach(effect => effect())
  return { tree, replacements, active, createCalls: () => createCalls }
}

function find(node, predicate) {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) return node.map(child => find(child, predicate)).find(Boolean)
  if (predicate(node)) return node
  return find(node.props?.children, predicate)
}

async function run() {
  const active = render()
  assert.deepEqual(active.replacements, [native], 'existing signed-in sessions must resume native consent')
  assert.equal(active.createCalls(), 0, 'resuming an active session must not create another session')
  assert.deepEqual(render({ loaded: false }).replacements, [], 'wait for Clerk to finish loading')
  assert.deepEqual(render({ signedIn: false }).replacements, [], 'signed-out users must retain the sign-in form')
  for (const target of ['https://evil.invalid/steal', '//evil.invalid/steal', 'javascript:alert(1)', '/sign-in?redirect_url=/sign-in', '/sign-up']) {
    assert.deepEqual(render({ target }).replacements, ['/'], 'reject unsafe or looping target ' + target)
  }
  assert.deepEqual(render({ target: 'https://www.rad-yar.com' + native }).replacements, [native])
  for (const key of ['redirectUrl', 'returnTo']) {
    assert.deepEqual(render({ rawSearch: '?' + key + '=' + encodeURIComponent(native) }).replacements, [native])
  }
  assert.deepEqual(render({ rawSearch: '', referrer: 'https://www.rad-yar.com/lernen/gehirn' }).replacements, ['/lernen/gehirn'])
  const fresh = render({ signedIn: false })
  const form = find(fresh.tree, node => node.type === 'form' && typeof node.props.onSubmit === 'function')
  assert.ok(form, 'normal sign-in form remains available')
  await form.props.onSubmit({ preventDefault() {} })
  assert.equal(fresh.createCalls(), 1)
  assert.equal(fresh.active.length, 1)
  assert.equal(fresh.active[0].session, 'native-test-session')
  assert.deepEqual(fresh.replacements, [native], 'fresh successful sign-in also resumes native consent with a document navigation')
  console.log('PASS existing/fresh sessions, loading/signed-out state, native challenge preservation, safe targets, redirect aliases and referrer fallback')
}
run().catch(error => { console.error(error); process.exitCode = 1 })
