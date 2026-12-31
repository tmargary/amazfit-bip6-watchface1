// Watch face commands: node tools/face.cjs <command> [face]
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { root, faceDir, readJson, listFaces, manifestFor, readSource } = require('./project.cjs')
const [command, id, ...rest] = process.argv.slice(2)
const buildDir = face => path.join(root, 'build', face)

function fail(message) { console.error(message); process.exit(1) }
function run(program, args, options = {}) {
  const result = spawnSync(program, args, { cwd: root, stdio: 'inherit', ...options })
  if (result.error) fail(result.error.message)
  if (result.status !== 0) process.exit(result.status ?? 1)
}
const python = (...args) => run(process.execPath, ['tools/python.cjs', ...args])
function zeus(action) {
  const local = path.join(root, 'node_modules/.bin', process.platform === 'win32' ? 'zeus.cmd' : 'zeus')
  // A fixed command string: the shell is only needed to launch zeus.cmd on Windows.
  run(`${fs.existsSync(local) ? `"${local}"` : 'zeus'} ${action}`, [], { cwd: buildDir(id), shell: true })
}

function copyJs(from, to, face, edit = source => source) {
  fs.mkdirSync(to, { recursive: true })
  for (const name of fs.readdirSync(from).filter(name => name.endsWith('.js'))) {
    fs.writeFileSync(path.join(to, name), edit(readSource(path.join(from, name), face)))
  }
}

// Assemble a standalone Zeus project in build/<face>. Safe to delete; never edit it.
function stage() {
  const out = buildDir(id)
  for (const part of ['assets', 'base', 'faces', 'watchface']) fs.rmSync(path.join(out, part), { recursive: true, force: true })
  copyJs(path.join(root, 'base/runtime'), path.join(out, 'base/runtime'), id)
  // Keep the entry at watchface/index like Zepp's samples; imports lose one level.
  copyJs(faceDir(id), path.join(out, 'watchface'), id, source => source.replaceAll("'../../base/", "'../base/"))
  fs.cpSync(path.join(faceDir(id), 'assets'), path.join(out, 'assets/bip-6'), { recursive: true })
  fs.copyFileSync(path.join(root, 'base/app.js'), path.join(out, 'app.js'))
  const manifest = manifestFor(id)
  fs.writeFileSync(path.join(out, 'app.json'), JSON.stringify(manifest, null, 2))
  fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify({ name: 'bip6-' + id, version: manifest.app.version.name, private: true, zeppos: true }, null, 2))
}
function test() {
  run(process.execPath, ['tools/check.cjs', id])
  if (fs.existsSync(path.join(faceDir(id), 'checks.cjs'))) run(process.execPath, [`faces/${id}/checks.cjs`])
}

const commands = {
  assets() { python('tools/generate_assets.py', id) },
  hands() { python('tools/generate_assets.py', id, '--hands') },
  test,
  build() { commands.assets(); test(); stage(); fs.rmSync(path.join(buildDir(id), 'dist'), { recursive: true, force: true }); zeus('build'); python('tools/audit_package.py', `build/${id}`) },
  // Upload the face and show a QR code for the Zepp app's developer mode.
  preview() { test(); stage(); zeus('preview --target "Amazfit Bip 6"') },
  dev() { test(); stage(); zeus('dev') },
  new() {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) fail('Use lowercase letters, digits and dashes for the face id')
    if (fs.existsSync(faceDir(id))) fail(`faces/${id} already exists`)
    // Zeus gives new projects a random test ID in 20000-30000; do the same.
    const used = listFaces().map(face => manifestFor(face).app.appId)
    let appId
    do appId = 20000 + Math.floor(Math.random() * 10001)
    while (used.includes(appId))
    const name = rest.join(' ') || id
    fs.cpSync(path.join(root, 'base/template'), faceDir(id), { recursive: true })
    const face = { ...readJson(path.join(faceDir(id), 'face.json')), appId, name }
    fs.writeFileSync(path.join(faceDir(id), 'face.json'), JSON.stringify(face, null, 2) + '\n')
    const index = path.join(faceDir(id), 'index.js')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace("name: 'Template'", () => 'name: ' + JSON.stringify(name)))
    console.log(`Created faces/${id} (appId ${appId}). Next: npm run build ${id}`)
  }
}

if (command === 'list') {
  for (const face of listFaces()) { const { app } = manifestFor(face); console.log(`${face.padEnd(14)} ${app.version.name.padEnd(8)} ${app.appId}  ${app.appName}`) }
} else if (!Object.hasOwn(commands, command)) {
  fail(`Commands: list, ${Object.keys(commands).join(', ')}`)
} else if (!id || (command !== 'new' && !listFaces().includes(id))) {
  fail(`Usage: npm run ${command} <face>\nFaces: ${listFaces().join(', ')}`)
} else commands[command]()
