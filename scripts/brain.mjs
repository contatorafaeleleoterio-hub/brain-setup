import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {createHash, randomUUID} from 'node:crypto'
const [root,op,arg]=process.argv.slice(2)
function check(ok,msg){if(!ok) throw Error(msg)}
check(root && path.isAbsolute(root) && ['init','status','pause','resume','answer','approve'].includes(op),'Informe pasta absoluta e operação válida.')
const dir=fs.realpathSync(root)
check(dir!==path.parse(dir).root && fs.statSync(dir).isDirectory(),'Selecione a pasta do projeto.')
check(dir!==fs.realpathSync(fileURLToPath(new URL('../',import.meta.url))),'Escolha uma pasta diferente da Skill.')
const brain=path.join(dir,'brain')
const fields=['Objetivo','Contexto','Entrega','Restrições','Verificação']
const head='# Briefing · Brain Setup 0.1\n\nRegistre somente respostas confirmadas. Revise os cinco campos antes de aprovar.\n'
const prog='# Progresso · Brain Setup 0.1\n'
const templates={
 'AGENTS.md':'# Regras do projeto\n\nLeia brain/progress.md e brain/briefing.md ao retomar. Consulte os demais arquivos sob demanda. Faça uma pergunta por vez. Date fatos e decisões, cite fontes e esclareça divergências antes de agir. Preserve o trabalho existente. Confira resultados e peça autorização antes de ações externas ou irreversíveis. Não registre segredos.\n',
 'briefing.md':head+fields.map((f,i)=>'\n## '+(i+1)+'. '+f+'\n\n[Pendente]\n').join(''),
 'me.md':'# Perfil\n\nRegistre responsabilidades, objetivos e critérios de decisão confirmados pelo responsável. Pergunte antes de inferir preferências.\n',
 'voice.md':'# Comunicação\n\nGuarde exemplos aprovados por público, com justificativa. Remova dados pessoais desnecessários.\n',
 'facts.md':'# Fatos\n\nPara cada fato, registre data, fonte e validade. Sinalize conflitos e confirme antes de substituir.\n',
 'decisions.md':'# Decisões\n\nRegistre data, decisão, motivo e condição de revisão. Preserve o histórico.\n',
 'inbox.md':'# Entrada\n\nAnote data, origem e dúvidas em aberto. Revise antes de incorporar à memória.\n',
 'progress.md':prog
}
const file=k=>path.join(k==='AGENTS.md'?dir:brain,k)
const stat=p=>fs.lstatSync(p,{throwIfNoEntry:false})
if(!stat(brain)&&op==='init')fs.mkdirSync(brain)
check(stat(brain)?.isDirectory(),'Pasta brain ausente ou vínculo simbólico.')
const read=k=>fs.readFileSync(file(k),'utf8').replace(/\r\n/g,'\n')
const created=[]
for(const k of Object.keys(templates)){
 const s=stat(file(k))
 check(s?s.isFile():op==='init','Verifique '+k)
 if(s&&['briefing.md','progress.md'].includes(k))check(read(k).startsWith(k==='briefing.md'?head:prog),'Arquivo incompatível. Preserve e concilie '+k)
}
if(stat(file('progress.md'))){
 const old=read('progress.md')
 check(old===prog||/^# Progresso · Brain Setup 0[.]1\n\nBloco: 01\nEstado: (entrevista|revisão|aprovado|pausado)\nPróximo: [^\n]+\nRevisão: [a-f0-9]{64}\nAtualização: [^\n]+\n$/.test(old),'Progresso personalizado. Concilie antes de continuar.')
}
const lock=path.join(brain,'.brain-setup.lock')
const input=op==='answer'?fs.readFileSync(0,'utf8'):''
if(op!=='status'){
 const old=stat(lock)
 if(old&&Date.now()-old.mtimeMs>60000)fs.rmdirSync(lock)
 check(!stat(lock),'Outra sessão está gravando. Tente de novo em 1 minuto.')
 fs.mkdirSync(lock)
}
try{
function write(k,v){
 const tmp=path.join(brain,'.'+randomUUID())
 fs.writeFileSync(tmp,v,{flag:'wx',mode:0o600})
 fs.renameSync(tmp,file(k))
 check(read(k)===v,'Erro de verificação')
}
if(op==='init')for(const [k,v] of Object.entries(templates)){
 if(!stat(file(k))){fs.writeFileSync(file(k),v,{flag:'wx',mode:0o600});created.push(k)}
}
if(op==='init'&&!stat(path.join(dir,'CLAUDE.md'))){fs.writeFileSync(path.join(dir,'CLAUDE.md'),'@AGENTS.md\n',{flag:'wx',mode:0o600});created.push('CLAUDE.md')}
let b=read('briefing.md'), p=read('progress.md')
const title=i=>'\n## '+(i+1)+'. '+fields[i]+'\n'
const at=fields.map((f,i)=>b.indexOf(title(i)))
check(at.every((x,i)=>x>=0&&(!i||x>at[i-1])),'Estrutura do briefing alterada. Revise antes de continuar.')
const parts=fields.map((f,i)=>b.slice(at[i]+title(i).length,at[i+1]).trim()||'[Pendente]')
const version=()=>createHash('sha256').update(b).digest('hex')
let done=p.includes('Estado: aprovado\n')&&p.includes('Revisão: '+version()+'\n')
let paused=p.includes('Estado: pausado\n')
if(op==='pause'&&!done)paused=true
if(op==='resume')paused=false
const secret=/ghp_\w{20}|github_pat_|\bsk-[\w-]{20}|AKIA[0-9A-Z]{16}|PRIVATE KEY-----|(senha|password|token|api[ _-]?key)\s*[:=]\s*\S{6}/i
const now=new Date().toISOString()
if(op==='answer'){
 check(!paused&&/^[1-5]$/.test(arg),'Retome ou confira o campo.')
 const value=input.replace(/\s+/g,' ').trim().replace(/^#+\s*/,'')
 check(value&&value!=='[Pendente]','Resposta vazia')
 check(!secret.test(value),'Parece conter senha ou chave. Reescreva sem o segredo.')
 const old=parts[arg-1]
 if(old!==value){
  if(old!=='[Pendente]')fs.appendFileSync(file('decisions.md'),'\n- '+now+' · Revisão de '+fields[arg-1]+'. Valor anterior: '+old.replace(/\s+/g,' ')+'\n')
  parts[arg-1]=value
  b=b.slice(0,at[0])+parts.map((t,i)=>title(i)+'\n'+t+'\n').join('')
  write('briefing.md',b)
  done=false
 }
}
const next=parts.indexOf('[Pendente]')+1
if(op==='approve'){
 check(!paused&&!next&&arg===version(),'Aprovação recusada. Confira pendências e revisão.')
 if(!done)fs.appendFileSync(file('decisions.md'),'\n- '+now+' · Briefing aprovado pelo responsável. Revisão '+version()+'\n')
 done=true
}
const state=done?'aprovado':paused?'pausado':next?'entrevista':'revisão'
const step=done?'Encerrado. Aguardar bloco 02.':next?'Campo '+next+' · '+fields[next-1]:'Confirmar briefing'
const summary=prog+'\nBloco: 01\nEstado: '+state+'\nPróximo: '+step+'\nRevisão: '+version()+'\n'
if(op!=='status'&&!p.startsWith(summary))write('progress.md',summary+'Atualização: '+now+'\n')
console.log(JSON.stringify({dir,created,state,step,revision:version(),saved:op==='answer'?parts[arg-1]:undefined}))
}finally{if(op!=='status')fs.rmdirSync(lock)}
