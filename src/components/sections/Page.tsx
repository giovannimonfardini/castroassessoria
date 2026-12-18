import {ProjectDemo} from "./ProjectDemo"
import {sections} from './catalog'; import type {Layer} from '../../content/site'
import {routes,layers} from '../../content/site'
import {draw,values} from '../ui/Layer'
const modes=['hidden lg:block','hidden md:block lg:hidden','block md:hidden']
export function Shared({index}:{index:number}){
 return layers.yyXYJL1tJ.children!.map((b,i)=><div key={b.id} className={modes[i]}>{draw(b.children![index],{},b)}</div>)
}
export function Page({route}:{route:typeof routes[number]}){
 const scope=route.item?{...values(route.item),currentItemId:route.item.id}:{}
 const variants = route.page.children!.map((b,i)=>({
   parent:b, nodes:sections[route.page.id]?.map(group=>group[i] as Layer) || b.children || []
 }))
 if(route.path!=='/') return variants.map(({parent,nodes},i)=><main key={parent.id} className={modes[i]}>{nodes.map(n=>draw(n,scope,parent))}</main>)
 const render = (part:'before'|'after')=>variants.map(({parent,nodes},i)=>{
   const split=nodes.findIndex(n=>n.name==='Approach')+1
   const visible=part==='before'?nodes.slice(0,split):nodes.slice(split)
   return <div key={parent.id} className={modes[i]}>{visible.map(n=>draw(n,scope,parent))}</div>
 })
 return <main>{render('before')}<ProjectDemo/>{render('after')}</main>
}
