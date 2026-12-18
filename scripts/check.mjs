import {chromium} from 'playwright'
import fs from 'node:fs'
import sharp from 'sharp'
const browser=await chromium.launch()
const pages=Object.values(JSON.parse(fs.readFileSync('src/content/pages.json'))).filter(n=>n.path)
const paths=Object.keys(JSON.parse(fs.readFileSync('.next/prerender-manifest.json')).routes)
for(const dir of ['local','compare'])fs.mkdirSync('screens/'+dir,{recursive:true})
await Promise.all([1200,810,390].map(async width=>{
const tab=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
tab.on('pageerror',e=>console.error(e.message.slice(0,80)))
for(const {path,id} of pages){
const route=path.includes(':')?path.split(':')[0]+(['nova','business-strategy','why-strategic-clarity-matters-more-than-ever'][['fBUJYVa19','xOaBUSFj5','zEIFm2hI2'].indexOf(id)]):path
await tab.goto('http://127.0.0.1:'+ (process.argv[2]||3127)+route)
await tab.evaluate(()=>document.fonts.ready)
const name=id+'-'+width+'.jpg'
const local=await tab.screenshot({path:'screens/local/'+name,fullPage:true,quality:85})
const original='screens/framer/'+name
if(!fs.existsSync(original))continue
const boxes=await tab.locator('main:visible > :visible').evaluateAll(nodes=>nodes.map(n=>({name:n.dataset.name,y:Math.round(n.getBoundingClientRect().top+scrollY),height:Math.round(n.getBoundingClientRect().height)})))
fs.mkdirSync('screens/sections',{recursive:true})
fs.writeFileSync('screens/sections/'+name+'.json',JSON.stringify(boxes))
const a=await sharp(original).metadata(),b=await sharp(local).metadata()
console.log(name,a.width,a.height,b.width,b.height)
const w=Math.min(a.width,width),left=await sharp(original).resize(w).toBuffer(),right=await sharp(local).resize(w).toBuffer()
await sharp({create:{width:w*2,height:Math.max(a.height,b.height)+10,channels:3,background:'white'}}).composite([{input:left,left:0,top:0},{input:right,left:w,top:0}]).jpeg().toFile('screens/compare/'+name)
}
}))
await browser.close()
