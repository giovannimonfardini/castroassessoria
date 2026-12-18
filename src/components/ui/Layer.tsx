import {createElement as h,ReactNode,CSSProperties,Fragment} from 'react'
import {layers,assets,collections,field,options,Layer} from '../../content/site'
import {Switch,Tabs} from '../Controls'
type Scope=Record<string,any>
function resolve(v:any,s:Scope):any{
 if(v?.type==='reference'){
 const [id,sub]=v.id.split('.')
 if(!sub)return s[id]
 const item=collections.flatMap(c=>c.children||[]).find(row=>row.id===s[id])
 return item&&field(item,sub)
 }
 if(v?.from){
 let a=resolve(v.from,s)
 for(const t of v.transforms||[]){
 if(t.name.includes('option'))a=options.get(a)||a
 if(t.name.toLowerCase().includes('date')&&Date.parse(a))a=new Date(a).toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 }
 return a
 }
 return v
}
export function values(n:Layer,s:Scope={}){
 return Object.fromEntries(Object.keys(n).filter(k=>k.startsWith('$control__')).map(k=>[k.slice(10),resolve(n[k],s)]))
}
function css(n:Layer,parent:Scope,s:Scope):CSSProperties{
 const horizontal=parent.stackDirection==='horizontal',grid=n.layout==='grid',absolute=n.position==='absolute'
 const fill=resolve(n.fill,s),url=typeof fill==='string'&&(fill.startsWith('/artigos/')?fill:assets[fill.split(',')[1]?.split('?')[0]])
 const style:Scope={}
 for(const key of 'maxWidth minWidth maxHeight minHeight aspectRatio padding gap overflow position opacity zIndex pointerEvents cursor border fontSize fontWeight letterSpacing lineHeight textTransform'.split(' '))if(n[key]!=null)style[key]=n[key]
 for(const dim of ['width','height']){
 const size=n[dim]
 if(size?.endsWith('fr')){
 if(horizontal===(dim==='width')&&parent.layout!=='grid')style.flex=parseFloat(size)+' 1 0%'
 else style[dim]='100%'
 }else style[dim]=size
 }
 if(n.borderColor&&!n.border){
 style.borderStyle=n.borderStyle||'solid'
 style.borderColor=n.borderColor
 style.borderWidth=[n.borderTop,n.borderRight,n.borderBottom,n.borderLeft].map(x=>x||'0').join(' ')
 }
 if(absolute){
 for(const k of ['left','right','bottom','top'])style[k]=n[k]
 if(!n.left&&!n.right)style.left=0
 if(!n.top&&!n.bottom)style.top=0
 }
 if(n.position==='sticky')style.top=n.positionStickyTop
 if(n.layout){
 style.display=grid?'grid':'flex'
 if(grid)style.gridTemplateColumns='repeat('+(n.gridColumnCount||1)+',minmax(0,1fr))'
 else style.flexDirection=n.stackDirection==='vertical'?'column':'row'
 style.flexWrap=n.stackWrapEnabled?'wrap':undefined
 style.alignItems=n.stackAlignment||n.gridAlignment
 style.justifyContent=n.stackDistribution
 }
 if(n.fontSize==='auto-fit')style.fontSize=typeof n.text==='string'&&n.text.length>10?'8.9cqw':'20.6cqw'
 if(n.children?.some(c=>c.fontSize==='auto-fit'))style.containerType='inline-size'
 if(n.fontName==='LED Dot')style.fontFamily='monospace'
 return {...style,background:url?'url("'+url+'") '+(n.fillImagePositionX||'50%')+' '+(n.fillImagePositionY||'50%')+' / cover no-repeat':typeof fill==='string'?fill:undefined,
 color:n.textColor,textAlign:n.textAlignment,borderRadius:n.radius,boxShadow:n.boxShadows?.join(','),maskImage:n.masks?.[0]?.mask,backdropFilter:n.backgroundBlur?'blur('+n.backgroundBlur+')':undefined}
}
export function draw(n:Layer,s:Scope={},parent:Scope={},key=n.id):ReactNode{
 if(n.visible===false||n.type==='PlaceholderNode')return null
 if(n.repeat){
 const items=resolve(n.repeat,s)
 if(Array.isArray(items))return items.map((item,i)=>draw({...n,repeat:undefined},{...s,...item},parent,key+i))
 }
 if(n.component){
 const c=layers[n.component],v=values(n,s)
 if(!c)return v.tabs?<Tabs key={key} tabs={v.tabs.split(', ')} />:null
 const variants=c.children!,chosen=variants.find(a=>a.id===v.variant)||variants[0]
 const scope={...s,...values(c),...v}
 const render=(a:Layer)=>draw({...a,...n,component:undefined,type:a.type,children:a.children,name:c.name,position:n.position||'relative',width:n.width||'auto',height:n.height==='auto'?a.height:n.height||a.height},scope,parent,key+a.id)
 let states:Layer[]=[]
 if(c.name==='FAQ Item')states=[chosen,...variants.filter(a=>a!==chosen)]
 if(c.name==='Navigation'&&chosen.name==='Phone')states=variants.slice(1)
 if(c.name==='Testimonials')states=variants.filter(a=>a.name?.split(' ')[0]===chosen.name?.split(' ')[0])
 return states.length?<Switch key={key} states={states.map(render)} kind={c.name!}/>:render(chosen)
 }
 const style=css(n,parent,s),effect=n.appearEffect?.enter||n.textEffect?.style||n.styleTransformEffect?.sections?.[0]
 const props:Scope={key,style,id:n.elementId,'data-name':n.name,className:n.textStylePreset?'t-'+n.textStylePreset:undefined}
 if(s.coverAlt&&resolve(n.fill,s)===s.jCvDzdJUd&&!n.children?.length){
   props.role='img'
   props['aria-label']=s.coverAlt
 }
 if(effect){props['data-start']='translateY('+parseFloat(effect.y||0)+'px) scale('+(effect.scale||1)+')';props['data-ms']=1000*parseFloat(effect.transition?.duration||'.7')}
 if(n.tickerEffect)props.className='ticker'
 if(s.category&&parent.collectionList)props['data-category']=s.category
 if(n.icon)return <span tabIndex={['List','X','Arrow Left','Arrow Right'].includes(n.icon)?0:undefined} key={key} data-icon={n.icon} style={{...style,height:n.width,background:n.$control__ezTt3ayMo||'currentColor',mask:'url(/icons/'+n.icon.replaceAll(' ','')+'.svg) center/contain no-repeat'}}/>
 if(n.name==='FAQ Item'||['X','List','Arrow Left','Arrow Right'].includes(n.icon))props.tabIndex=0
 if(n.type.startsWith('Form')){
 const input={...props,name:n.formInputName,placeholder:n.formInputPlaceholder,required:n.formInputRequired}
 if(n.formSelectOptions)return h('select',input,n.formSelectOptions.map((o:Scope)=>h('option',{key:o.value,value:o.value},o.title)))
 return h(n.formTextAreaResizable!=null?'textarea':'input',{...input,type:n.formTextInputType})
 }
 let link=resolve(n.link,s)
 let href=resolve(link?.href||link,s)
 if(href?.href){link=href;href=link.href}
 if(n.linkStylePreset)props['data-link']=n.linkStylePreset
 if(typeof href==='string'&&href.includes('/:'))href=href.split('/:')[0]+'/'+resolve(link.collectionItem,s)
 if(typeof href==='string')props.href=href
 let tag=props.href?'a':n.tag||n.htmlTag||'div'
 if(tag==='form'||tag==='button')tag='div'
 let body:ReactNode
 const list=n.collectionList
 if(list){
 const c=collections.find(a=>a.id===list.collection)
 const sort=list.sorting?.[0],id=sort?.variable.id
 const rows=[...c?.children||[]].filter(row=>row.id!==s.currentItemId&&(list.filters||[]).every((filter:Scope)=>filter.transforms.every((t:Scope)=>t.name!=='equals'||field(row,filter.variableId.id)===t.value)))
 if(id)rows.sort((a,b)=>String(field(a,id)).localeCompare(String(field(b,id)),'pt-BR',{numeric:true})*(sort.direction==='desc'?-1:1))
 const category=c?.variables.find((v:Layer)=>v.name==='Category')
 body=rows.slice(0,list.limit||rows.length).map(row=>n.children?.map(child=>draw(child,{...s,...values(row),category:options.get(field(row,category?.id))||field(row,category?.id)},n,row.id+child.id)))
 }else if(n.type==='RichTextNode'){
 const text=resolve(n.text,s)
 if(Array.isArray(text)){tag='article';body=text.map((b:Layer)=>h(b.tag||'p',{key:b.id,className:'t-'+n[b.tag==='p'?'stylePresetParagraph':'stylePresetHeading'+b.tag.slice(1)]},b.children?.map(run=>run.text).join('')))}
 else body=typeof text==='object'?null:options.get(text)||text
 }else body=n.children?.map(child=>draw(child,s,n))
 return h(tag,props,body)
}
