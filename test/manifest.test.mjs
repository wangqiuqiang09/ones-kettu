import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { load } from '../test-support/load.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const NAME = 'ones'
/** A Chinese character is as wide as two letters. */
const widthOf = (text) => [...text].reduce((width, sign) => width + (sign.codePointAt(0) > 0x2e80 ? 2 : 1), 0)
/** What a group of the manifest needs the script to listen to. */
const LISTENERS = { mentions: ['mention.search', 'mention.content'], views: ['view.data', 'view.action'], actions: ['action.run'] }
/** Which calls of Kettu a permission lets the script make, so that none is asked for without use. */
const USES = {
  'network.custom': ['network.open'],
  tools: ['exports.'],
  'prompt.attach': ['mention.search'],
  'git.read': ['git.status'],
  'sessions.summary': ['sessions.list', 'sessions.get'],
  'projects.paths': ['projectPath'],
  'sessions.start': ['sessions.start'],
}

/** The icons Kettu has by name, as the types list them. */
const ICONS = new Set(
  readFileSync(path.join(ROOT, 'types', 'index.d.ts'), 'utf8')
    .match(/export type ViewIcon =([^/]+)/)[1]
    .match(/(?<=')[a-z-]+(?=')/g),
)
const permission =
  /^(?:sessions\.summary|sessions\.content|sessions\.start|sessions\.control|tools|prompt\.attach|requests\.check|requests\.answer|bots\.bridge|network\.custom|kettu\.connector|remote\.hosts|remote\.stream|remote\.forward|projects\.paths|desktop\.control|usage\.read|models\.ask|providers\.read|files\.read|files\.write|git\.read|git\.write|workspace\.read|process\.run|system\.open|system\.notify|background|network:(?:\*\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})$/
const SETTING_TYPES = new Set(['boolean', 'string', 'text', 'number', 'select', 'secret', 'url'])
const REQUIRED_SETTING_TYPES = new Set(['string', 'secret', 'url'])
const ALLOWED_CATEGORIES = new Set(['bots', 'development', 'notifications', 'desktop-ui', 'productivity', 'automation'])
const bilingual = (text, where) => {
  assert.ok(text && typeof text === 'object' && !Array.isArray(text), `${where} must be bilingual`)
  assert.deepEqual(Object.keys(text).sort(), ['en', 'zh-CN'], `${where} locales`)
  for (const value of Object.values(text)) assert.ok(typeof value === 'string' && value.trim().length > 0, `${where}: ${value}`)
}

const manifest = JSON.parse(readFileSync(path.join(ROOT, NAME, 'plugin.json'), 'utf8'))
const entry = manifest.extensions['sh.kettu']
const source = readFileSync(path.join(ROOT, NAME, entry.script), 'utf8')
/** The script without what it says of itself in comments. */
const bare = source.replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

test('the manifest is the format Kettu reads', () => {
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  assert.equal(manifest.name, NAME)
  assert.match(manifest.version, /^1\.\d+\.\d+$/)
  assert.ok(manifest.description.length > 0 && manifest.license === 'MIT')
  assert.match(manifest.author?.name ?? '', /^[\w-]+$/)
  assert.equal(manifest.author?.url, `https://github.com/${manifest.author?.name}`)
  // The folder of the plugin in the repository the manifest names.
  const [, owner, repository] = /^https:\/\/github\.com\/([\w-]+)\/([\w.-]+)$/.exec(manifest.repository ?? '') ?? []
  assert.ok(owner && repository, `repository ${manifest.repository}`)
  assert.equal(owner, manifest.author?.name, 'the repository is the author’s own')
  assert.equal(manifest.homepage, `${manifest.repository}/tree/main/${NAME}`)
  assert.ok(
    Array.isArray(manifest.keywords) && manifest.keywords.length > 0 && manifest.keywords.every((word) => typeof word === 'string' && word.trim().length > 0),
    'keywords',
  )
  assert.deepEqual([entry.format, entry.api, entry.script], [1, 1, './sh.kettu/main.js'])
  // Released before the version it needs refuse it, as the range says.
  assert.match(entry.kettu ?? '', /^>=\d+\.\d+\.\d+\s*\|\|\s*0\.0\.0$/)
  assert.ok(ALLOWED_CATEGORIES.has(entry.category), `category ${entry.category}`)
  assert.equal(entry.category, 'development')
  assert.ok(entry.permissions.every((one) => permission.test(one)), entry.permissions.join())
  assert.equal(new Set(entry.permissions).size, entry.permissions.length, 'duplicate permissions')
  for (const text of [entry.title, entry.description]) bilingual(text, 'title')
  assert.deepEqual(Object.keys(entry.title).sort(), ['en', 'zh-CN'])
  // The Marketplace refuses a new version whose description is wider than a line of its list.
  for (const text of [...Object.values(entry.description), manifest.description]) assert.ok(widthOf(text) <= 60, `${text} is ${widthOf(text)} wide`)
  assert.equal(entry.description.en, manifest.description)
  for (const group of ['views', 'actions', 'slots', 'mentions']) {
    for (const item of entry[group] ?? []) {
      bilingual(item.title, `${group} ${item.id}`)
      if (item.description) bilingual(item.description, `${group} ${item.id}`)
      if (item.icon !== undefined) assert.ok(ICONS.has(item.icon), `${group} ${item.id}: icon ${item.icon}`)
    }
  }
  for (const view of entry.views ?? []) {
    assert.equal(view.kind, 'page', `view ${view.id} is a page`)
    // Only the first is also a pane: the sidebar shows it beside the session.
    assert.equal(view.pane, view.id === 'ones' ? true : undefined, `view ${view.id} pane`)
  }
  // Every view a slot opens is declared; an action says where it goes when it runs.
  const views = new Set(entry.views.map((view) => view.id))
  for (const slot of entry.slots) assert.ok(views.has(slot.view), `${slot.id} opens view ${slot.view}`)
  for (const slot of entry.slots) assert.equal(slot.slot, 'sidebar.page')
  // A section only groups the settings under it, so it has a title and no key.
  const settings = (entry.settings ?? []).filter((one) => one.type !== 'section')
  const keys = settings.map((one) => one.key)
  assert.equal(new Set(keys).size, keys.length)
  assert.ok(keys.every((key) => /^[a-z][a-zA-Z0-9_]{0,63}$/.test(key)))
  for (const setting of settings) {
    assert.ok(SETTING_TYPES.has(setting.type), `setting ${setting.key} type ${setting.type}`)
    bilingual(setting.title, `setting ${setting.key}`)
    if (setting.description) bilingual(setting.description, `setting ${setting.key}`)
    if (setting.required !== undefined) {
      assert.equal(typeof setting.required, 'boolean')
      if (setting.required) assert.ok(REQUIRED_SETTING_TYPES.has(setting.type), `setting ${setting.key} cannot be required`)
    }
  }
  // The address may be anywhere, as a server of one's own is: that is what network.custom is asked for.
  assert.equal(settings.find((one) => one.key === 'server')?.type, 'url')
  assert.equal(settings.find((one) => one.key === 'token')?.type, 'secret')
  assert.deepEqual(
    settings.filter((one) => one.required).map((one) => one.key),
    ['server', 'token'],
  )
})

test('the script is checked, small, and does what the manifest says', () => {
  assert.ok(source.startsWith('// @ts-check\n'))
  assert.ok(statSync(path.join(ROOT, NAME, entry.script)).size <= 256 * 1024)
  // The sandbox has none of these: a script that used one would stop on a real host.
  for (const missing of ['new URL(', 'TextEncoder', 'btoa(', 'crypto.', 'Intl.']) assert.ok(!source.includes(missing), `the sandbox has no ${missing}`)
  // The key goes in a header: no address carries it.
  assert.ok(!/token=\$\{/.test(source) && !/[?&]token=/.test(source), 'the key is never put in an address')
  const plugin = load(NAME)
  for (const [group, events] of Object.entries(LISTENERS)) {
    if ((entry[group] ?? []).length > 0) for (const event of events) assert.match(source, new RegExp(`kettu\\.on\\('${event.replace('.', '\\.')}'`), `${group} need ${event}`)
  }
  for (const tool of entry.tools ?? []) {
    assert.equal(typeof plugin.exports[tool.name], 'function', `tool ${tool.name}`)
    assert.match(tool.name, /^[a-z][a-z0-9_]{0,23}$/)
    assert.ok(tool.description.length <= 1000)
    assert.equal(tool.inputSchema.type, 'object')
    for (const argument of tool.inputSchema.required ?? []) assert.ok(argument in tool.inputSchema.properties, `${tool.name}: required ${argument}`)
    // What is told of an argument is the name the script takes it by.
    const [, names = ''] = new RegExp(`\\b${tool.name}\\s*=\\s*(?:async\\s*)?\\(\\s*\\{([^}]*)\\}`).exec(bare) ?? []
    const given = names.match(/\.\.\.|[\w$]+(?=\s*(?:[=:,}]|$))/g) ?? []
    for (const argument of Object.keys(tool.inputSchema.properties)) assert.ok(given.includes('...') || given.includes(argument), `${tool.name}: the script does not take ${argument}`)
  }
  assert.deepEqual(Object.keys(plugin.exports).sort(), entry.tools.map((tool) => tool.name).sort())
  // Each permission is asked for because the script uses it.
  for (const one of entry.permissions) assert.ok(USES[one]?.some((call) => source.includes(call)), `permission ${one} is not used`)
  // And each call the script makes is allowed by one of them, or needs none.
  const free = ['settings.get', 'settings.secret', 'storage.get', 'storage.set', 'network.read', 'network.close', 'views.refresh', 'ui.focusSession']
  const called = [...source.matchAll(/kettu\.call\('([a-z]+\.[a-zA-Z.]+)'/g)].map(([, call]) => call)
  assert.ok(called.length > 10)
  for (const call of called) assert.ok(free.includes(call) || Object.values(USES).some((calls) => calls.includes(call)), `${call} needs a permission the manifest does not ask for`)
  assert.deepEqual([...new Set(called)].sort(), [
    'git.status',
    'network.close',
    'network.open',
    'network.read',
    'sessions.get',
    'sessions.list',
    'sessions.start',
    'settings.get',
    'settings.secret',
    'storage.get',
    'storage.set',
    'ui.focusSession',
    'views.refresh',
  ])
})

test('the icon is a full-bleed square RGB PNG the Marketplace shows', () => {
  const file = path.join(ROOT, NAME, 'assets', 'icon.png')
  assert.ok(existsSync(file), 'ones/assets/icon.png')
  const data = readFileSync(file)
  assert.deepEqual([...data.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  assert.equal(data.toString('latin1', 12, 16), 'IHDR')
  const [width, height] = [data.readUInt32BE(16), data.readUInt32BE(20)]
  const colorType = data[25]
  assert.ok(width === height && width >= 256 && width <= 1024, `${width} x ${height}`)
  assert.equal(colorType, 2, `icon must be opaque RGB PNG (color type 2), got ${colorType}`)
  assert.equal(data[24], 8, '8 bits per channel')
  assert.equal(data[26], 0, 'not interlaced')
  assert.ok(statSync(file).size <= 512 * 1024)
})

test('the READMEs are plain text for the listing', () => {
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const text = readFileSync(path.join(ROOT, NAME, file), 'utf8')
    assert.ok(text.length > 200 && text.length <= 4000, `${file} has ${text.length} characters`)
    assert.ok(!/^#{1,6} /m.test(text) && !text.includes('```') && !/\*\*|\]\(/.test(text), `${file} is plain text`)
    assert.ok(!text.includes('Settings > Plugins'), 'the README points to the plugin page in the Marketplace')
    // The listing shows the first line alone: it says what the plugin is.
    assert.ok(text.split('\n')[0].trim().length <= 100, `${file} starts short`)
  }
})

test('the notices of what was taken from elsewhere are kept', () => {
  const license = readFileSync(path.join(ROOT, 'LICENSE'), 'utf8')
  assert.match(license, /Copyright \(c\) \d{4} wangqiuqiang09/)
  assert.ok(license.includes('Kettu (types/ and test-support/, from https://github.com/KettuAI/plugins)'), 'the types and the harness are Kettu’s')
  assert.ok(license.includes('Amigoer (test-support/plugin-api/)'), 'the harness is Amigoer’s')
  assert.ok(existsSync(path.join(ROOT, 'test-support', 'plugin-api', 'LICENSE')))
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const text = readFileSync(path.join(ROOT, file), 'utf8')
    const links = ['README.md', 'README.zh-CN.md'].map((readme) => [`(${NAME}/${readme})`, `(./${NAME}/${readme})`]).flat()
    assert.ok(links.some((link) => text.includes(link)), `${file} links to the plugin`)
  }
})
