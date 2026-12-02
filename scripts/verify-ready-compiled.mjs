// Private four-framework distribution experiment. Does not change the source package or publish.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile, stat, symlink } from 'node:fs/promises'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root=fileURLToPath(new URL('../',import.meta.url))
const packageRoot=join(root,'packages/ready')
const seed=process.argv[2], framework=process.argv[3]??'react'
if(!seed||!['react','vue','solid','svelte'].includes(framework))throw Error('Usage: node scripts/verify-ready-compiled.mjs <consumer pnpm-lock.yaml> [react|vue|solid|svelte] [Svelte packager directory]')
const evidence=await mkdtemp('/tmp/ready-compiled-'+framework+'-')
const staging=join(evidence,'package')
const consumer=join(evidence,framework)
await mkdir(staging)
console.log('Compiled '+framework+' evidence:',evidence)
const run=(command,args,cwd=root)=>execFileSync(command,args,{cwd,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024,env:{...process.env,NODE_PATH:''}})
const tsc=join(root,'node_modules/typescript/bin/tsc')
const original=JSON.parse(await readFile(join(packageRoot,'package.json'),'utf8'))
const runtime=framework==='solid'?'solid-js':framework
const entry='dist/'+framework+'/index.'+(framework==='solid'?'jsx':'js')
const entryConditions=framework==='solid'?{solid:'./'+entry,default:'./'+entry}:framework==='svelte'?{svelte:'./'+entry,default:'./'+entry}:{import:'./'+entry}
const manifest={...original,description:'Private '+framework+' distribution experiment',files:['dist','*.css','themes','README.md','THEMING.md'],
  exports:{['./'+framework]:{types:'./dist/'+framework+'/index.d.ts',...entryConditions},'./types':{types:'./dist/types.d.ts',import:'./dist/types.js'},'./theme.css':'./theme.css','./themes/shadcn.css':'./themes/shadcn.css','./package.json':'./package.json'},
  peerDependencies:Object.fromEntries(Object.entries(original.peerDependencies).filter(([name])=>['@destyler-kit/'+framework,runtime,...(framework==='react'?['react-dom']:[])].includes(name)))}
delete manifest.peerDependenciesMeta
assert.equal(manifest.private,true)
await writeFile(join(staging,'package.json'),JSON.stringify(manifest,null,2))

if(framework==='react'||framework==='solid')await writeFile(join(evidence,'compile.log'),run(process.execPath,[tsc,'--target','ES2022','--lib','ES2022,DOM,DOM.Iterable','--module','ESNext','--moduleResolution','Bundler','--jsx',framework==='react'?'react-jsx':'preserve',...(framework==='solid'?['--jsxImportSource','solid-js']:[]),'--strict','--skipLibCheck','--esModuleInterop','--declaration','--noEmitOnError','--rootDir',packageRoot,'--outDir',join(staging,'dist'),join(packageRoot,framework+'/index.tsx'),join(packageRoot,'types.ts')]))
else if(framework==='vue') {
  const config={compilerOptions:{target:'ES2022',lib:['ES2022','DOM','DOM.Iterable'],module:'ESNext',moduleResolution:'Bundler',strict:true,skipLibCheck:true,declaration:true,emitDeclarationOnly:true,noEmitOnError:true,rootDir:packageRoot,outDir:join(staging,'dist')},files:[join(packageRoot,'vue/index.ts'),join(packageRoot,'types.ts')]}
  const configPath=join(evidence,'tsconfig.vue.json')
  await writeFile(configPath,JSON.stringify(config))
  await writeFile(join(evidence,'compile.log'),run(process.execPath,[join(root,'node_modules/vue-tsc/bin/vue-tsc.js'),'-p',configPath]))
  const {build}=await import('vite'), vue=(await import('@vitejs/plugin-vue')).default
  await build({configFile:false,plugins:[vue()],build:{outDir:join(staging,'dist'),emptyOutDir:false,minify:false,lib:{entry:{'vue/index':join(packageRoot,'vue/index.ts'),types:join(packageRoot,'types.ts')},formats:['es']},rollupOptions:{external:id=>id==='vue'||id.startsWith('@destyler-kit/vue'),output:{preserveModules:true,preserveModulesRoot:packageRoot,entryFileNames:'[name].js'}}}})
}

else {
  assert.ok(process.argv[4],'Svelte requires an isolated @sveltejs/package@2.5.8 installation directory')
  const packager=resolve(process.argv[4],'node_modules/@sveltejs/package')
  const version=JSON.parse(await readFile(join(packager,'package.json'),'utf8')).version
  assert.equal(version,'2.5.8')
  const src=join(evidence,'src')
  await mkdir(src)
  for(const name of await readdir(packageRoot))if(name.endsWith('.ts')||name==='svelte')await cp(join(packageRoot,name),join(src,name),{recursive:true})
  await symlink(join(root,'node_modules'),join(evidence,'node_modules'),'dir')
  await writeFile(join(evidence,'package.json'),JSON.stringify(manifest,null,2))
  const configPath=join(evidence,'tsconfig.json')
  await writeFile(configPath,JSON.stringify({compilerOptions:{target:'ES2022',module:'ESNext',moduleResolution:'Bundler',strict:true,skipLibCheck:true,allowJs:true,isolatedModules:true,lib:['ES2022','DOM','DOM.Iterable']},include:['src/**/*']}))
  await writeFile(join(evidence,'compile.log'),run(process.execPath,[join(packager,'svelte-package.js'),'-i','src','-o','package/dist','--tsconfig','tsconfig.json'],evidence))
  await rm(join(evidence,'node_modules')) // Never allow the consumer to fall back to repository dependencies.
}


// The source uses bundler-style extensionless paths. Rewrite only emitted
// module specifiers to real ESM files, including declaration import types.
async function exists(file){try{return (await stat(file)).isFile()}catch{return false}}
async function rewriteCode(code,file,offset=0){
  const source=ts.createSourceFile(file.endsWith('.svelte')?'script.ts':file,code,ts.ScriptTarget.Latest,true)
  const replacements=[]
  const visit=node=>{
    if(ts.isStringLiteral(node)&&node.text.startsWith('.')){
      const parent=node.parent
      const isModule=(ts.isImportDeclaration(parent)||ts.isExportDeclaration(parent))&&parent.moduleSpecifier===node
        || ts.isLiteralTypeNode(parent)&&ts.isImportTypeNode(parent.parent)
        || ts.isCallExpression(parent)&&parent.expression.kind===ts.SyntaxKind.ImportKeyword
      if(isModule)replacements.push({start:node.getStart(source)+1+offset,end:node.getEnd()-1+offset,text:node.text})
    }
    ts.forEachChild(node,visit)
  }
  visit(source)
  for(const item of replacements){
    const base=resolve(dirname(file),item.text)
    if(item.text.endsWith('.svelte'))assert.ok(await exists(base),item.text)
    else if(!/\.(js|jsx)$/.test(item.text)){
      if(file.endsWith('.d.ts')){assert.ok(await exists(base+'.d.ts'),item.text);item.text+='.js'}
      else if(await exists(base+'.js'))item.text+='.js'
      else if(await exists(base+'.jsx'))item.text+='.jsx'
      else throw Error('Unresolved relative specifier '+file+' '+item.text)
    }
  }
  return replacements
}
async function rewrite(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    const file=join(directory,entry.name)
    if(entry.isDirectory()){await rewrite(file);continue}
    if(!/\.(js|jsx|d\.ts|svelte)$/.test(file))continue
    const code=await readFile(file,'utf8')
    const replacements=file.endsWith('.svelte')?(await Promise.all([...code.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(match=>rewriteCode(match[1],file,match.index+match[0].indexOf('>')+1)))).flat():await rewriteCode(code,file)
    let output=code
    for(const item of replacements.sort((a,b)=>b.start-a.start)){
      output=output.slice(0,item.start)+item.text+output.slice(item.end)
    }
    await writeFile(file,output)
    if(file.endsWith('.svelte.d.ts'))await writeFile(file.replace(/\.svelte\.d\.ts$/,'.d.svelte.ts'),output)
  }
}
await rewrite(join(staging,'dist'))
for(const name of await readdir(packageRoot))if(name.endsWith('.css')||['README.md','THEMING.md','themes'].includes(name))await cp(join(packageRoot,name),join(staging,name),{recursive:true})
const pack=JSON.parse(run('npm',['pack',staging,'--json','--ignore-scripts','--pack-destination',evidence,'--cache','/tmp/ready-clean-npm-cache']))[0]
await writeFile(join(evidence,'pack.json'),JSON.stringify(pack,null,2))
assert.ok(pack.files.some(file=>file.path===entry))
assert.ok(pack.files.some(file=>file.path==='dist/'+framework+'/index.d.ts'))
assert.ok(pack.files.every(file=>!file.path.endsWith('.tsx')&&!file.path.endsWith('.vue')&&(framework==='svelte'||!file.path.endsWith('.svelte'))))
run(process.execPath,[join(root,'scripts/create-ready-consumer.mjs'),framework,consumer,join(evidence,pack.filename)])
await cp(seed,join(consumer,'pnpm-lock.yaml'))
await writeFile(join(consumer,'install.log'),run('pnpm',['install','--ignore-scripts',...(process.env.READY_CONSUMER_ONLINE?[]:['--offline']),'--no-frozen-lockfile'],consumer))
const lock=await readFile(join(consumer,'pnpm-lock.yaml'),'utf8')
assert.ok(lock.includes(pack.integrity))
await rm(join(consumer,'node_modules'),{recursive:true,force:true})
await writeFile(join(consumer,'frozen-install.log'),run('pnpm',['install','--ignore-scripts','--offline','--frozen-lockfile'],consumer))
assert.equal(await readFile(join(consumer,'pnpm-lock.yaml'),'utf8'),lock)
assert.deepEqual(await readdir(join(consumer,'node_modules/@destyler-kit')),[framework])
await writeFile(join(consumer,'node-next.ts'),`import {Checkbox,Select,Dialog} from '@destyler/ready-prototype/${framework}'
import type {CheckboxProps,ReadyTriggerRefOptions} from '@destyler/ready-prototype/types'
const check:CheckboxProps={label:'Check',inputRef:node=>node?.focus()}
const focus:ReadyTriggerRefOptions={triggerRef:node=>node?.focus()}
type C=${framework==='vue'?"InstanceType<typeof Checkbox>['$props']":"import('"+runtime+"').ComponentProps<typeof Checkbox>"}
const component:C={label:'Check',inputRef:node=>{const input:HTMLInputElement|null=node;input?.focus()}}
// @ts-expect-error wrong native target
const invalid:C={label:'Check',inputRef:(node:HTMLButtonElement|null)=>{}}
void [Checkbox,Select,Dialog,check,focus,component,invalid]`)
await writeFile(join(consumer,'nodenext.log'),run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit','--strict','--skipLibCheck','--module','NodeNext','--moduleResolution','NodeNext','--target','ES2022','--lib','ES2022,DOM,DOM.Iterable',...(framework==='solid'?['--jsx','preserve','--jsxImportSource','solid-js']:[]),'node-next.ts'],consumer))
await writeFile(join(consumer,'types.log'),run('pnpm',['run','check'],consumer))
await writeFile(join(consumer,'build.log'),run('pnpm',['run','build'],consumer))
if(framework==='react'||framework==='vue'){
await writeFile(join(consumer,'node-ssr.mjs'),framework==='react'?`import assert from 'node:assert/strict'
import * as Ready from '@destyler/ready-prototype/react'
import {createElement as h} from 'react'
import {renderToString} from 'react-dom/server'
const ref=()=>{throw Error('SSR invoked native ref')}
assert.equal(Object.keys(Ready).filter(x=>x!=='createToastController').length,45)
assert.match(import.meta.resolve('@destyler/ready-prototype/react'),/dist\\/react\\/index\\.js$/)
const html=renderToString(h('main',null,h(Ready.Checkbox,{label:'Agree',defaultChecked:true,inputRef:ref}),h(Ready.Switch,{label:'Switch',inputRef:ref}),h(Ready.Select,{label:'Workspace',options:[{value:'studio',label:'Studio'}],defaultValue:'studio',triggerRef:ref}),h(Ready.Dialog,{title:'Welcome',trigger:'Open',triggerRef:ref})))
assert.match(html,/checked=""/);assert.match(html,/Studio/);assert.match(html,/Open/)
console.log('PASS native Node ESM SSR, 45 components, no native ref invoked')`:`import assert from 'node:assert/strict'
import * as Ready from '@destyler/ready-prototype/vue'
import {h,createSSRApp} from 'vue'
import {renderToString} from 'vue/server-renderer'
const ref=()=>{throw Error('SSR invoked native ref')}
assert.equal(Object.keys(Ready).filter(x=>x!=='createToastController').length,45)
assert.match(import.meta.resolve('@destyler/ready-prototype/vue'),/dist\\/vue\\/index\\.js$/)
const html=await renderToString(createSSRApp({render:()=>h('main',null,[h(Ready.Checkbox,{label:'Agree',defaultChecked:true,inputRef:ref}),h(Ready.Switch,{label:'Switch',inputRef:ref}),h(Ready.Select,{label:'Workspace',options:[{value:'studio',label:'Studio'}],defaultValue:'studio',triggerRef:ref}),h(Ready.Dialog,{title:'Welcome',trigger:'Open',triggerRef:ref})])}))
assert.match(html,/checked/);assert.match(html,/Studio/);assert.match(html,/Open/)
console.log('PASS native Vue Node ESM SSR, 45 components, no native ref invoked')`)
await writeFile(join(consumer,'node-ssr.log'),run(process.execPath,['node-ssr.mjs'],consumer))
}else{
 await writeFile(join(evidence,'compiler-ssr.log'),run(process.execPath,[join(root,'scripts/verify-ready-compiler-ssr.mjs'),consumer,framework,evidence],root))
}
await writeFile(join(evidence,'results.json'),JSON.stringify([{framework,build:'pass',types:'pass'}]))
console.log('PASS private '+framework+' archive, pnpm frozen reinstall, NodeNext types, Vite production and '+(framework==='react'||framework==='vue'?'native Node SSR':'compiler SSR with hydration fixture')+':',pack.integrity)
