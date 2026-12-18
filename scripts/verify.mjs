import { chromium } from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
const tab=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
const base='http://127.0.0.1:'+process.argv[2]
const errors=[]
tab.on('pageerror',e=>errors.push(e.message))
const routes=Object.keys(JSON.parse(fs.readFileSync('.next/prerender-manifest.json')).routes).filter(x=>!x.startsWith('/_'))
for(const route of routes){
 const response=await tab.request.get(base+route)
 if(!response.ok())console.log(route,response.status())
}
console.log(routes.length,'routes')
await tab.goto(base)
await tab.waitForTimeout(450)
tab.setDefaultTimeout(3000)
for(const name of ['List','X'])await tab.locator('[data-icon="'+name+'"]:visible').first().click()
console.log('navigation OK')
const faq=tab.locator('[data-name="FAQ Item"]:visible').first()
const old=await faq.innerText()
await faq.click()
await tab.waitForTimeout(150)
assert.notEqual(await faq.innerText(),old)
console.log('FAQ OK')
const quotes=tab.locator('[data-name="Testimonials"]:visible').last()
const first=await quotes.innerText()
await quotes.locator('[data-icon="Arrow Right"]').first().click()
await tab.waitForTimeout(150)
assert.notEqual(await quotes.innerText(),first)
console.log('testimonials OK')
await tab.goto(base+'/team')
await tab.waitForTimeout(350)
const cards=tab.locator('[data-category]:visible'),count=await cards.count()
await tab.locator('.tabs:visible button').nth(1).click()
await tab.waitForTimeout(150)
console.log('team',count,await cards.count(),errors.slice(0,2))
assert.ok(await cards.count()>0&&await cards.count()<count)
}finally{await browser.close()}
