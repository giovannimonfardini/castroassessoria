import raw from './pages.json'
import cms from '../../reference/contentManagement.json'
import images from './images.json'
import articles from './artigos.json'
export type Layer={id:string,type:string,name?:string|null,children?:Layer[],[key:string]:any}
export const layers:Record<string,Layer>=raw
export const assets:Record<string,string>=images
// Match the field IDs used by the exported Insights layouts.
const insights:Layer[]=articles.map((article,index)=>({
 id:article.slug,type:'CollectionItemNode',
 $control__wfyPydFhw:article.title,
 $control__YlfIOix7R:article.slug,
 $control__It_Rc1K2T:article.category,
 $control__bMUX7rQQq:article.author,
 $control__jCvDzdJUd:article.cover,
 $control__j9X9E3hrI:article.date,
 $control__P4mpuxp6U:Math.ceil(article.paragraphs.join(' ').split(/\s+/).length/200)+' min de leitura',
 $control__UYn9_G9Cj:article.author,
 $control__BFe_ab07n:article.paragraphs.map((text,i)=>({
   id:article.slug+'-'+i,tag:'p',children:[{text}]
 })),
 $control__ZaNqUA6BP:index===0,
 $control__source:article.source,
 $control__sourceLabel:article.sourceLabel,
 $control__coverAlt:article.alt,
}))
export const collections:Layer[]=cms.children.map(c=>c.id==='c8E3u0Rit'?{...c,children:insights}:c)
export const field=(item:Layer,key:string)=>item?.['$control__'+key]
export const options=new Map(collections.flatMap(c=>c.variables.flatMap((v:Layer)=>v.cases||[])).map((v:Layer)=>[v.id,v.name] as const))
export const routes=Object.values(layers).filter(p=>p.path).flatMap(page=>{
 const collection=collections.find(c=>page.path.endsWith(':'+c.id))
 const key=collection?.variables.find((v:Layer)=>v.type==='slug').id
 return (collection?.children||[undefined]).map(item=>({page,item,path:collection&&item?page.path.replace(':'+collection.id,field(item,key)):page.path as string}))
})
