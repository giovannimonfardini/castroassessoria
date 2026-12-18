import fs from 'node:fs'
const assets=new Set(fs.readdirSync('reference').flatMap(f=>Array.from(fs.readFileSync('reference/'+f,'utf8').matchAll(/(?:asset-reference,|framerusercontent.com\/images\/)([\w.-]+)/g),m=>m[1])))
const map={}
for(const id of assets)map[id]='https://framerusercontent.com/images/'+id
async function download(id){
const dest='/images/'+id
try{
if(!fs.existsSync('public'+dest)){
const r=await fetch(map[id])
if(!r.ok)throw Error(String(r.status))
fs.writeFileSync('public'+dest,Buffer.from(await r.arrayBuffer()))
}
map[id]=dest
}catch(e){console.error(id,e.message)}
}
const ids=[...assets]
while(ids.length)await Promise.all(ids.splice(0,6).map(download))
fs.writeFileSync('src/content/images.json',JSON.stringify(map,null,2))
console.log(assets.size)
