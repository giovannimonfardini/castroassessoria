const fs=require('fs'),sharp=require('sharp')
const index=require('../reference/index.json')
const pages=index.filter(n=>n[3]).map(([,name,id,path])=>({id,name,path}))
const components=index.filter(n=>n[0]==='ComponentNode').map(([,name,id])=>{
 const variants=require('../reference/'+id+'.json').children
 const flatten=(n,p='',out={})=>{
 for(const [k,v] of Object.entries(n)){
 if(['id','left','top'].includes(k)&&!p||k.startsWith('$')&&!k.startsWith('$control')||k==='id')continue
 if(v&&typeof v==='object')flatten(v,p+k+'.',out)
 else out[p+k]=v
 }
 return out
 }
 const base=flatten(variants[0])
 return {name,id,primary:variants[0].name,variants:variants.map(v=>{
 const obj=flatten(v)
 return {name:v.name,id:v.id,changes:Object.fromEntries([...new Set([...Object.keys(obj),...Object.keys(base)])].filter(k=>base[k]!==obj[k]).map(k=>[k,obj[k]??null]))}
 })}
})
fs.writeFileSync('reference/variants.json',JSON.stringify(components,null,2))
async function main(){
let html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>CONSORA · Comparações</title><style>body{font:16px system-ui;margin:3vw;color:#222}summary{cursor:pointer;padding:14px;background:#f3f3f5;border-radius:10px;margin:6px 0}a{color:#284783}img{max-width:100%}p{line-height:1.6}</style><h1>CONSORA</h1><p>Framer à esquerda e Next.js à direita. Capturas completas por largura. Os recortes usam a posição local com margem de segurança para diferenças de altura.</p>'
for(const {id,name,path} of pages){
 html+='<h2>'+name+'</h2>'
 for(const width of [1200,810,390]){
 const file=id+'-'+width+'.jpg',boxes=require('../screens/sections/'+file+'.json')
 const ref=sharp('screens/framer/'+file)
 const {height}=await ref.metadata()
 const actual=(await sharp('screens/local/'+file).metadata()).height
 html+='<details><summary>'+width+' px · altura original '+height+' px · altura local '+actual+' px</summary><p><a href="compare/'+file+'">Comparação completa</a> · <a href="framer/'+file+'">Framer</a> · <a href="local/'+file+'">Next.js</a></p>'
 const margin=Math.abs(height-actual)+24
 for(const [i,box] of boxes.entries()){
 const top=Math.max(0,box.y-margin),bottom=Math.min(height,box.y+box.height+margin)
 if(bottom<=top)continue
 const dest='sections/'+id+'-'+width+'-'+i+'.jpg'
 await ref.clone().extract({left:0,top,width,height:bottom-top}).jpeg({quality:92}).toFile('screens/'+dest)
 html+='<a href="'+dest+'">'+(box.name||i+1)+'</a> · '
 }
 html+='<p><img loading="lazy" src="compare/'+file+'"></p></details>'
 }
}
fs.writeFileSync('screens/index.html',html+'</html>')
}
main()
