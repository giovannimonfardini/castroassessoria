'use client'

import {useEffect, useRef, useState} from 'react'
import {ArrowCounterClockwise, ArrowUpRight, Pause, Play, CaretDown, FileText, Cursor, HandPointing, Check, UploadSimple, CircleNotch} from '@phosphor-icons/react'
import s from './ProjectDemo.module.css'

const steps = [
  {
    title:'Selecione o mês',
    text:'Preencha apenas as suas informações de faturamento mensal.',
    duration:11200,
    phases:[0,900,1600,2100,3300,4600,5400,7200],
    labels:['Selecione o mês de referência','Selecionando Dezembro 2026','Informe suas entradas e saídas','Preenchendo entradas do mês','Preenchendo saídas do mês','Anexe seu extrato bancário','Enviando extrato bancário…','Extrato anexado'],
    route:[[0,92,90],[900,18,36],[1600,18,36],[2050,27,37],[2800,27,37],[3300,68,37],[4100,68,37],[4800,52,65],[5400,52,65],[6500,88,59],[8000,92,89]]
  },
  {
    title:'Importe e calcule em 1 clique',
    text:'Importação de todas as notas fiscais (exclusivo Notasy) e cálculo automático dos impostos.',
    duration:18500,
    phases:[0,1000,1800,3200,6600,9400],
    labels:['Importe suas notas fiscais','Importar minhas notas','Acessando sua conta','Importando e analisando suas notas','139 notas importadas com a Notasy','Notas importadas e valores de pagamento'],
    route:[[0,92,90],[1000,53,83],[1800,53,83],[3100,92,70],[9200,92,70],[13500,94,88]]
  },
  {
    title:'Receba, pague e pronto',
    text:'Você recebe a guia no sistema, paga e está tudo resolvido.',
    duration:8000,
    phases:[0,1000,1800,3000,3600],
    labels:['Consulte seus impostos do mês','Abrindo as ações do PIS','Escolha Ver guia de imposto','Abrindo a guia de imposto','Guia disponível para pagamento'],
    route:[[0,92,89],[1000,83,40],[1800,83,40],[3000,73,57],[3600,73,57],[4650,74,32],[6300,92,89]]
  }
]

const progress=(t:number,start:number,length:number)=>Math.max(0,Math.min(1,(t-start)/length))
const smooth=(x:number)=>x*x*(3-2*x)
function fade(t:number,start:number,end=Infinity){
  const opacity=Math.min(progress(t,start,400),1-progress(t,end,400))
  return {opacity,transform:'translateY('+((1-opacity)*(t>end?-8:12))+'px)',visibility:opacity?'visible' as const:'hidden' as const}
}

function Pointer({step,t}:{step:number,t:number}){
  const {route,duration}=steps[step]
  const index=route.findLastIndex(([at])=>t>=at)
  const [a,x,y]=route[index]
  const [b,u,v]=route[index+1] || [duration,x,y]
  const f=smooth(progress(t,a,b-a))
  const hand=step===0?(t>=850&&t<1650)||(t>=4700&&t<5450):step===1?t>=950&&t<1850:(t>=950&&t<1850)||(t>=2950&&t<3650)
  const Icon=hand?HandPointing:Cursor
  return <Icon className={s.cursor} weight="fill" style={{left:x+(u-x)*f+'%',top:y+(v-y)*f+'%',opacity:Math.min(progress(t,0,250),progress(duration-t,0,250))}}/>
}

type SceneProps={t:number, jump:(time:number,hold?:boolean)=>void}
const months=['Dezembro','Novembro','Outubro','Setembro']
const totals=['…','R$ 2.776,19','R$ 1.805,12','R$ 1.896,88']

function Entries({t,jump}:SceneProps){
  const uploaded=t>=7200
  return <>
    <div className={s.scene} style={fade(t,-400,1600)} inert={t>=1600}>
      <div className={s.title}><b>Contabilidade mensal</b>2026</div>
      <div className={s.table}>
        <div><span>Descrição</span><span>Total</span>Status</div>
        {months.map((month,i)=>{
          const cells=<><span>{month} 2026</span><span>{totals[i]}</span><em className={i===0?s.pending:i===1?s.late:s.paid}>{['Pendente','Atrasado','✓ Pago','✓ Pago'][i]}</em></>
          return i?<div key={month}>{cells}</div>:<button key={month} className={t>=900?s.highlight:''} onClick={()=>jump(1600)}>{cells}</button>
        })}
      </div>
    </div>
    <div className={s.scene} style={fade(t,1600)}>
      <div className={s.title}><b>Dezembro 2026</b>Entradas e saídas</div>
      <div className={s.fields}>{['Entradas','Saídas'].map((label,i)=>{
        const start=i?3300:2100
        const active=t>=start&&t<(i?4600:3300)
        return <div key={label}>{label}<div className={active?s.typing:''}>R$ <strong>{['128.400,00','73.260,00'][i].slice(0,Math.floor(Math.max(0,t-start)/65))}{active&&Math.floor(t/450)%2===0?'|':''}</strong></div></div>
      })}</div>
      {t<5400?<button className={s.drop} onClick={()=>jump(5400)}><UploadSimple size={20}/>Anexar extrato bancário<small>Arquivo .CSV</small></button>:
        <div className={s.file}><FileText size={20}/><span>extrato-dezembro-2026.csv<small>CSV · 84 KB</small></span>
          {uploaded?<Check/>:<CircleNotch style={{transform:'rotate('+t*.45+'deg)'}}/>}
          <i style={{transform:'scaleX('+progress(t,5400,1800)+')'}}/>
        </div>}
      {t>=5400&&<p>{uploaded?'✓ Extrato anexado':'Enviando extrato bancário…'}</p>}
    </div>
  </>
}

function Invoices({t,jump}:SceneProps){
  const count=Math.round(139*smooth(progress(t,3200,3300)))
  return <>
    <div className={s.scene} style={fade(t,-400,3200)} inert={t>=3200}>
      <div className={s.title}><b>Declaração de atividades</b>Dezembro 2026</div>
      <b>Notas fiscais</b>
      <div className={s.drop}><UploadSimple size={18}/>Carregue ou arraste e solte<small>Arquivo .ZIP até 10 MB</small></div>
      <div className={s.import}>Importe com a Notasy
        <button disabled={t>=1800} onClick={()=>jump(1800)}>{t>=1800?'Acessando sua conta':'Importar minhas notas'}</button>
      </div>
    </div>
    <div className={s.loading} style={fade(t,3200,6600)} inert={t>=6600}>
      <CircleNotch size={28} style={{transform:'rotate('+t*.45+'deg)'}}/>
      <b>Importando e analisando suas notas</b>
      <progress max={139} value={count}/>{count} de 139 notas
      <button onClick={()=>jump(0,true)}>Cancelar importação</button>
    </div>
    <div className={s.scene} style={fade(t,6600)}>
      Impostos　›　Declaração de atividades
      <div className={s.title}><b>Declaração de atividades</b>Dezembro 2026</div>
      <div className={s.viewport}>
        <div className={s.results} style={{transform:'translateY(calc((190px - 100%) * '+smooth(progress(t,9400,4000))+'))'}}>
          <b>Notas fiscais</b>
          <div className={s.file}><Check/>139 notas fiscais importadas com a Notasy</div>
          <div className={s.table}>
            <div><span>Tipo</span><span>Presunção</span>Valor em nota</div>
            <div><span>Produto (NF-e)</span><span>8%</span>R$ 7.432,94</div>
            <div><span>Serviço (NFS-e)</span><span>32%</span>R$ 1.927.128,77</div>
            <div><b>Total em notas</b><span/>R$ 1.934.561,71</div>
          </div>
          <b>Valores e pagamento</b>
          <div className={s.summary}>
            <div>Impostos para Dezembro<b>R$ 53,39</b></div>
            <div>Impostos para Abril<b>R$ 290,72</b></div>
            <div>Impostos acumulados para Abril<b>R$ 7.189,61</b></div>
          </div>
        </div>
      </div>
    </div>
  </>
}

function Taxes({t,jump}:SceneProps){
  const open=t>=1800&&t<3600
  return <>
    <div className={s.scene} style={fade(t,-400,3600)} inert={t>=3600}>
      <div className={s.title}><b>Impostos</b>Dezembro 2026</div>
      <div className={s.table+' '+s.taxes}>
        <div><span>Imposto</span><span>Valor</span>Status</div>
        {['PIS','COFINS','ISS'].map((name,i)=><div key={name}>
          <span>{name}</span><span>R$ {['357,33','1.649,22','769,64'][i]}</span>
          <em className={i===2?s.paid:s.pending}>{i===2?'✓ Pago':'Pendente'}</em>
          {i===0?<div className={s.actions}>
            <button aria-expanded={open} onClick={()=>jump(open?0:2200,true)}>Ações <CaretDown/></button>
            {open&&<div className={s.menu} style={fade(t+100,1800)}>
              <button className={t>=3000?s.highlight:''} onClick={()=>jump(3600)}><FileText/>Ver guia de imposto</button>
              <span><Check/>Marcar como pago</span>
            </div>}
          </div>:<span className={s.dummy}>Ações <CaretDown/></span>}
        </div>)}
      </div>
      <p>A guia fica disponível nas ações do imposto.</p>
    </div>
    <div className={s.report} style={fade(t,3600)}>
      <b><FileText size={18}/>Documento de Arrecadação</b>
      <p>PIS · Simples Nacional · Dez/2026</p>
      <div><span>Vencimento<br/>25/12/2026</span><span>Documento<br/>07.20.18310...</span></div>
      <div>Valor a pagar<strong>R$ 357,33</strong></div>
      <div className={s.bars}/>
    </div>
  </>
}

const scenes=[Entries,Invoices,Taxes]

function Chapter({index}:{index:number}){
  const card=useRef<HTMLDivElement>(null)
  const panel=useRef<HTMLDivElement>(null)
  const elapsed=useRef(0)
  const [t,setTime]=useState(0)
  const hasLooped=useRef(false)
  const [paused,setPaused]=useState(false)
  const step=steps[index]
  const Scene=scenes[index]
  const phase=step.phases.findLastIndex(at=>at<=t)

  function jump(time:number,hold=false){
    hasLooped.current=false
    elapsed.current=time
    setTime(time)
    setPaused(hold)
  }

  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setPaused(motion.matches)
    update()
    motion.addEventListener('change',update)
    return ()=>motion.removeEventListener('change',update)
  },[])

  useEffect(()=>{
    const el=panel.current!
    const next=card.current!.nextElementSibling
    let frame=0, last=0, queued=0
    function tick(now:number){
      if(last){
        elapsed.current+=now-last
        if(elapsed.current>=step.duration){
          elapsed.current%=step.duration
          hasLooped.current=true
        }
      }
      last=now
      setTime(elapsed.current)
      frame=requestAnimationFrame(tick)
    }
    function sync(){
      queued=0
      const rect=el.getBoundingClientRect()
      const bottom=Math.min(innerHeight,next?.getBoundingClientRect().top??innerHeight,rect.bottom)
      const visible=bottom-Math.max(0,rect.top)>rect.height*.2
      el.inert=!!next && bottom<=rect.top && rect.top<innerHeight
      if(!visible||paused||document.hidden){
        cancelAnimationFrame(frame)
        frame=last=0
      }else if(!frame) frame=requestAnimationFrame(tick)
    }
    function schedule(){if(!queued) queued=requestAnimationFrame(sync)}
    const resize=new ResizeObserver(schedule)
    resize.observe(el)
    const observer=new IntersectionObserver(schedule,{threshold:[0,.2,1]})
    observer.observe(el)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(queued)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      document.removeEventListener('visibilitychange',sync)
    }
  },[paused,step])

  return <div className={s.card} ref={card}>
    <div className={s.caption}>
      <span>{index+1}</span>
      <div><h3>{step.title}</h3><p>{step.text}</p>
        {index===1&&<small>Usa outro emissor? Você exporta a planilha dele e sobe aqui. O cálculo é o mesmo. Com a Notasy, nem isso: as notas entram sozinhas.</small>}
      </div>
    </div>
    <div className={s.backdrop}>
      <div className={s.panel} ref={panel} role="group" aria-label={step.title}>
        <header><strong>Castro Assessoria</strong>{index?'Dezembro 2026':'Contabilidade mensal'}</header>
        <div className={s.stage} style={{opacity:Math.min(progress(step.duration-t,0,260),!hasLooped.current?1:progress(t,0,260))}}>
          <Scene t={t} jump={jump}/>
          <Pointer step={index} t={t}/>
        </div>
        <footer>
          <span>{step.labels[phase]}</span>
          <button aria-label={paused?'Reproduzir':'Pausar'} onClick={()=>setPaused(!paused)}>{paused?<Play weight="fill"/>:<Pause weight="fill"/>}</button>
          <button aria-label="Reiniciar demonstração" onClick={()=>jump(0)}><ArrowCounterClockwise/></button>
        </footer>
        <div className={s.track} style={{transform:'scaleX('+t/step.duration+')'}}/>
      </div>
    </div>
  </div>
}

export function ProjectDemo(){
  return <section id="demonstracao" className={s.section} aria-labelledby="monthly-title">
    <div className={s.copy}>
      <div className={s.eyebrow}>○　<span>01</span>　O fim da burocracia</div>
      <h2 id="monthly-title">Contabilidade mensal resolvida em <em>3 passos simples</em></h2>
      <p>A Castro Assessoria conversa com a Notasy. Seu contábil e fiscal resolvidos em poucos cliques:</p>
      <div className={s.links}>
        <a href="/book-a-consultation">Falar com especialista <ArrowUpRight/></a>
        <a href="/contact">Abrir empresa grátis <ArrowUpRight/></a>
      </div>
    </div>
    <div className={s.stack}>{steps.map((step,i)=><Chapter key={step.title} index={i}/>)}</div>
  </section>
}
