'use client'
import {useState,ReactNode,useEffect} from 'react'
export function Switch({states,kind}:{states:ReactNode[],kind:string}){
 const [index,set]=useState(0)
 function change(target:HTMLElement){
 if(target.closest('a'))return
 const icon=target.closest('[data-icon]')?.getAttribute('data-icon')
 if(kind==='Navigation'&&!icon)return
 set((index+(icon==='Arrow Left'?-1:1)+states.length)%states.length)
 }
 return <div style={{display:'contents'}} onClick={e=>change(e.target as HTMLElement)} onKeyDown={e=>{if(e.key==='Enter')change(e.target as HTMLElement)}}>{states[index]}</div>
}
export function Effects(){
 useEffect(()=>{
 document.querySelectorAll<HTMLAnchorElement>('a[data-link]').forEach(a=>{if(!a.hash&&a.pathname===location.pathname)a.setAttribute('aria-current','page')})
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 const el=e.target as HTMLElement
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:0,transform:el.dataset.start,filter:'blur(5px)'},{opacity:1,transform:'none',filter:'none'}],{duration:Number(el.dataset.ms),easing:'cubic-bezier(.2,.8,.2,1)'})
 obs.unobserve(el)
 }))
 document.querySelectorAll('[data-start]').forEach(n=>obs.observe(n))
 return ()=>obs.disconnect()
 },[])
 return null
}
export function Tabs({tabs}:{tabs:string[]}){
 const [active,set]=useState(0)
 return <div className="tabs">{tabs.map((name,i)=><button key={name} aria-pressed={i===active} onClick={e=>{
 set(i);e.currentTarget.closest('section,main')?.querySelectorAll<HTMLElement>('[data-category]').forEach(el=>el.hidden=!!i&&el.dataset.category!==name)
 }}>{name}</button>)}</div>
}
