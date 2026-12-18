import fs from 'node:fs'
fs.mkdirSync('screens/framer',{recursive:true})
for(const f of fs.readdirSync('reference').filter(f=>f.startsWith('shots-'))){
 await Promise.all(JSON.parse(fs.readFileSync('reference/'+f)).map(async({value},i)=>{
 if(!value?.startsWith('https://framerusercontent.com/screenshots/'))return
 const file='screens/framer/'+f.slice(6,-5)+'-'+[1200,810,390][i]+'.jpg'
 if(fs.existsSync(file))return
 const r=await fetch(value)
 if(r.ok)fs.writeFileSync(file,Buffer.from(await r.arrayBuffer()))
 else console.error(r.status)
 }))
}
