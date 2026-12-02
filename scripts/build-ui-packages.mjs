import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,readFile,writeFile,cp} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildFrameworkPackage} from './build-ui-framework.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const frameworks=['react','vue','solid','svelte']
const requested=process.argv.slice(2)
assert.ok(requested.every(f=>frameworks.includes(f)), 'Expected react, vue, solid or svelte')
const destination=join(root,'artifacts/ui-packages')
await mkdir(destination,{recursive:true})
const results=[]
for(const framework of requested.length?requested:frameworks) {
  const evidence=await mkdtemp(join(destination,`${framework}-`))
  const staging=join(evidence,'package')
  const {manifest,entry}=await buildFrameworkPackage({framework,evidence,staging,publicName:true})
  assert.equal(manifest.name,`@destyler-ui/${framework}`)
  assert.equal(manifest.private,true,'Local preview must not publish over the old package')
  assert.ok(manifest.exports['.'])
  assert.deepEqual(Object.keys(manifest.peerDependencies).filter(name=>name.startsWith('@destyler-kit/')),[`@destyler-kit/${framework}`])
  const pack=JSON.parse(execFileSync('npm',['pack',staging,'--json','--ignore-scripts','--pack-destination',evidence],{cwd:root,encoding:'utf8'}))[0]
  assert.ok(pack.files.some(file=>file.path===entry))
  assert.ok(pack.files.some(file=>file.path===`dist/${framework}/index.d.ts`))
  assert.ok(pack.files.some(file=>file.path==='theme.css'))
  assert.ok(pack.files.every(file=>!frameworks.some(other=>other!==framework&&file.path.startsWith(`dist/${other}/`))))
  results.push({framework,name:manifest.name,version:manifest.version,archive:join(evidence,pack.filename),integrity:pack.integrity})
  console.log(JSON.stringify(results.at(-1)))
}
await writeFile(join(destination,'results.json'),JSON.stringify(results,null,2))
