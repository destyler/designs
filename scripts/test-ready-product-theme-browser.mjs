import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {createServer} from 'node:http'
import {join,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {buildThemeContract} from './build-ready-theme-contract.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const dir=await mkdtemp(join(root,'node_modules/.product-theme-'))
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'}
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)
  if(!/^(react|vue|solid|svelte)\/(index\.html|assets\/[\w.-]+)$/.test(path))return res.writeHead(404).end()
  res.writeHead(200,{'content-type':types[extname(path)]}).end(await readFile(join(dir,path)))
 }catch{res.writeHead(404).end()}
})
let browser
try{
 await buildThemeContract(dir)
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject))
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 for(const fw of ['react','vue','solid','svelte']){
  const page=await browser.newPage({viewport:{width:960,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+fw+'/index.html')
   const section=page.locator('#product-scope'), product=page.locator('#shadcn'), nested=page.locator('#nested-midnight')
   const control=(scope,name)=>scope.locator('[data-scope="'+name+'"][data-part="control"]').first()
   const width=node=>node.evaluate(e=>e.getBoundingClientRect().width)
   const height=node=>node.evaluate(e=>e.getBoundingClientRect().height)
   const initial=product.getByRole('dialog',{name:'初始打开'})
   await initial.waitFor()
   await initial.locator(':focus').waitFor()
   await page.keyboard.press('Escape')
   await initial.waitFor({state:'hidden'})
   await product.getByText('接收更新',{exact:true}).waitFor()
   assert.equal(await width(control(product,'checkbox')),16,fw)
   assert.equal(await width(control(product,'switch')),32,fw)
   assert.equal(await width(control(nested,'checkbox')),22,fw)
   assert.equal(await width(control(nested,'switch')),42,fw)
   assert.equal(await width(control(page.locator('#unscoped'),'checkbox')),22,fw)
   const hostStyle=await page.locator('#host-button').evaluate(e=>[getComputedStyle(e).fontSize,getComputedStyle(e).backgroundColor,getComputedStyle(e).color])
   const border=await control(product,'checkbox').evaluate(e=>getComputedStyle(e).borderColor)
   assert.equal(border,'rgb(113, 113, 122)')
   const checkbox=product.getByRole('checkbox',{name:'接收更新'})
   await product.getByText('接收更新',{exact:true}).click()
   assert.equal(await checkbox.isChecked(),true)
   const sw=product.getByRole('switch',{name:'通知'})
   await product.getByText('通知',{exact:true}).click()
   assert.equal(await sw.isChecked(),true)
   const select=product.locator('[data-scope="select"][data-part="trigger"]').first()
   assert.equal(await height(select),36)
   await select.click()
   await product.getByRole('option',{name:'工作室'}).first().click()
   assert.match(await select.textContent(),/工作室/)
   await product.getByRole('button',{name:'打开对话框'}).click()
   const dialog=product.getByRole('dialog')
   await dialog.waitFor()
   assert.equal(await dialog.evaluate(e=>getComputedStyle(e).paddingTop),'24px')
   await dialog.locator(':focus').waitFor()
   await page.keyboard.press('Escape')
   await dialog.waitFor({state:'hidden'})
   await page.locator('#toggle-product-theme').click()
   assert.equal(await section.getAttribute('data-rd-theme'),'midnight')
   assert.equal(await width(control(product,'checkbox')),22)
   assert.equal(await width(control(product,'switch')),42)
   assert.equal(await checkbox.isChecked(),true)
   assert.equal(await sw.isChecked(),true)
   assert.match(await select.textContent(),/工作室/)
   await page.locator('#toggle-product-theme').click()
   assert.equal(await width(control(product,'checkbox')),16)
   assert.equal(await checkbox.isChecked(),true)
   assert.deepEqual(await page.locator('#host-button').evaluate(e=>[getComputedStyle(e).fontSize,getComputedStyle(e).backgroundColor,getComputedStyle(e).color]),hostStyle)
   const form=product.locator('[data-defaults]')
   const formData=()=>form.evaluate(e=>Array.from(new FormData(e).entries()))
   const defaultCheck=form.getByRole('checkbox',{name:'默认同意'})
   const defaultSelect=form.locator('[data-scope="select"][data-part="trigger"]')
   assert.equal(await defaultCheck.isChecked(),true)
   assert.deepEqual(await formData(),[['consent','on'],['space','studio']])
   await form.getByText('默认同意',{exact:true}).click()
   await defaultSelect.click()
   await form.getByRole('option',{name:'个人空间'}).click()
   assert.deepEqual(await formData(),[['space','personal']])
   await form.getByRole('button',{name:'重置默认值'}).click()
   await page.waitForFunction(()=>JSON.stringify(Array.from(new FormData(document.querySelector('#shadcn [data-defaults]')).entries()))===JSON.stringify([['consent','on'],['space','studio']]))
   assert.equal(await defaultCheck.isChecked(),true)
   assert.match(await defaultSelect.textContent(),/工作室/)
   assert.deepEqual(errors,[])
   console.log('PASS '+fw+': packed CSS, scope geometry, nested isolation, contrast, value preservation, dialog keyboard dismissal')
  }finally{await page.close()}
 }
}finally{await browser?.close();if(server.listening)await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true})}
