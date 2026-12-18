import {notFound} from 'next/navigation'
import {routes} from '../../content/site'
import {Page} from '../../components/sections/Page'
export function generateStaticParams(){return routes.filter(r=>r.path!=='/').map(r=>({slug:r.path.slice(1).split('/')}))}
export default async function Route({params}:{params:Promise<{slug:string[]}>}){
 const path='/'+(await params).slug.join('/')
 const route=routes.find(r=>r.path===path)
 if(!route)notFound()
 return <Page route={route}/>
}
