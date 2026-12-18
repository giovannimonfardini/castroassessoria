const fs=require('fs'),read=id=>require('../reference/'+id+'.json')
const data={}, icons=new Set()
for(let [type,name,id] of read('index'))if(/^(WebPage|Component|LayoutTemplate)Node$/.test(type)){
data[id]=JSON.parse(JSON.stringify(read(id),(k,v)=>{
if(k==='icon')icons.add(v)
if(/^\$(rect|mediaQuery|groundNodeId|scopeId|parentId)|^padding[A-Z]|^radius[A-Z]/.test(k))return
return v
}))
}
fs.writeFileSync('src/content/pages.json',JSON.stringify(data,null,2))
;(async()=>{const lib=await import('@phosphor-icons/react/dist/ssr'), React=require('react'),render=require('react-dom/server').renderToStaticMarkup
fs.mkdirSync('public/icons',{recursive:true})
for(let name of icons){const key=name.replaceAll(' ','');if(!lib[key])throw Error(key)
fs.writeFileSync('public/icons/'+key+'.svg',render(React.createElement(lib[key],{size:32})))}
const token=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-')
let css='@import "tailwindcss" source(none);\n@source "../components";\n@theme static {\n--breakpoint-md:810px;--breakpoint-lg:1200px;--font-sans:"Inter Variable",sans-serif;\n'
for(let c of read('colors').children)css+='--color-'+token(c.name)+':'+c.light+';\n'
css+='}\n:root{'+read('colors').children.map(c=>'--token-'+c.id+':var(--color-'+token(c.name)+');').join('\n')+'}\n'
for(let p of read('presets').children.filter(x=>x.type==='TextStylePresetNode')){
const name='type-'+token(p.name)+'-'+p.id.toLowerCase().replaceAll('_','x')
const rule=b=>'font-size:'+b.fontSize+';letter-spacing:'+b.letterSpacing+';line-height:'+(b.lineHeight||'1.2em')+';'
const b=p.breakpoint
const style='text-transform:'+(p.textTransform||'none')+';font-weight:'+p.fontWeight+';'+rule(b?.small||p)+(b?.medium?'@media(min-width:810px){'+rule(b.medium)+'}@media(min-width:1200px){'+rule(b.default)+'}':'')
css+='@utility '+name+'{'+style+'}\n.t-'+p.id+'{'+style+'}\n'
}
fs.writeFileSync('src/app/globals.css',css+'\n'+fs.readFileSync('scripts/base.css','utf8'))
})()
