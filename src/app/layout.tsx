import '@fontsource-variable/inter/standard.css'
import './globals.css'
import {Shared} from '../components/sections/Page'
import {Effects} from '../components/Controls'
export const metadata={title:'Castro Assessoria — Contabilidade e Assessoria Empresarial',description:'Contabilidade consultiva, gestão fiscal, departamento pessoal, abertura de empresas, planejamento tributário e BPO financeiro com segurança e clareza.'}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="pt-BR" suppressHydrationWarning><body suppressHydrationWarning><Shared index={0}/>{children}<Shared index={2}/><Effects/></body></html>
}
