// Host-only helpers shared by the build tool and the checks.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const faceDir = id => path.join(root, 'faces', id)
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'))

const listFaces = () => fs.readdirSync(path.join(root, 'faces'))
  .filter(id => fs.existsSync(path.join(faceDir(id), 'face.json')))

function manifestFor(id) {
  const face = readJson(path.join(faceDir(id), 'face.json'))
  const manifest = readJson(path.join(root, 'base/app.template.json'))
  Object.assign(manifest.app, { appId: face.appId, appName: face.name, version: face.version, description: face.description })
  manifest.i18n['en-US'].appName = face.name
  // Zeus sees the same relative folders as the repository, so imports match.
  manifest.targets['bip-6'].module.watchface.path = `faces/${id}/index`
  return manifest
}

const readSource = (file, id) => fs.readFileSync(file, 'utf8')
  .replace(/__FACE_VERSION__/g, () => manifestFor(id).app.version.name)

// Minimal module loader for host checks: each file keeps its own scope, and all
// exports are also placed on ctx so checks can call them directly. Supports the
// syntax used here: single-line named imports, `export function` and `export const`.
function loadFace(id, ctx) {
  const cache = new Map()
  const load = file => {
    if (cache.has(file)) return cache.get(file)
    const exports = {}
    cache.set(file, exports)
    const names = []
    const source = readSource(file, id)
      .replace(/^import \{([^}]*)\} from '([^']+)'$/gm, (_, list, target) =>
        `const {${list.replace(/ as /g, ': ')}} = __load(${JSON.stringify(path.resolve(path.dirname(file), target + '.js'))})`)
      .replace(/^export (function|const) (\w+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}` })
    if (/^(import|export) /m.test(source)) throw new Error(`${file}: unsupported import/export syntax`)
    const run = new vm.Script(`(function(__load,__exports){${source}\nObject.assign(__exports,{${names}})})`, { filename: file }).runInContext(ctx)
    run(load, exports)
    Object.assign(ctx, exports)
    return exports
  }
  load(path.join(faceDir(id), 'index.js'))
  return [...cache.keys()]
}

module.exports = { root, faceDir, readJson, listFaces, manifestFor, readSource, loadFace }
