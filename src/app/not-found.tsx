import {routes} from '../content/site'
import {Page} from '../components/sections/Page'
export default function View(){return <Page route={routes.find(r=>r.path==='/404')!}/>}
