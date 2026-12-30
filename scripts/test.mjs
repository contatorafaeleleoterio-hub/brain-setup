import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const script=fileURLToPath(new URL('./brain.mjs',import.meta.url))
let dir=fs.mkdtempSync(path.join(os.tmpdir(),'brain test '))
const run=(op,arg='',input='')=>JSON.parse(execFileSync(process.execPath,[script,dir,op,String(arg)],{input,stdio:'pipe'}))
try{
 assert.equal(run('init').created.length,9)
 const progress=path.join(dir,'brain/progress.md')
 const saved=fs.readFileSync(progress,'utf8')
 fs.appendFileSync(progress,'Nota manual')
 assert.throws(()=>run('init'))
 assert.equal(fs.readFileSync(progress,'utf8'),saved+'Nota manual')
 fs.writeFileSync(progress,saved)
 fs.writeFileSync(path.join(dir,'AGENTS.md'),'original')
 assert.equal(run('init').created.length,0)
 assert.equal(fs.readFileSync(path.join(dir,'AGENTS.md'),'utf8'),'original')
 assert.throws(()=>run('approve'))
 run('answer',1,'Organizar projeto')
 run('pause')
 assert.equal(run('init').state,'pausado')
 assert.match(run('resume').step,/Campo 2/)
 for(let i=2;i<=5;i++)run('answer',i,'Teste '+i)
 const v=run('status')
 assert.equal(v.state,'revisão')
 const changed=run('answer',3,'Um guia')
 assert.throws(()=>run('approve',v.revision))
 assert.equal(run('approve',changed.revision).state,'aprovado')
 assert.equal(run('init').state,'aprovado')
 assert.equal(run('answer',4,'Somente local').state,'revisão')
 fs.writeFileSync(path.join(dir,'brain/briefing.md'),'original')
 assert.throws(()=>run('init'))
 console.log('OK • inicialização, preservação, pausa, retomada, revisão, aprovação e conflitos')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
// Casos da 0.1.2, cada um em uma pasta nova
const file=k=>path.join(dir,k)
const text=k=>fs.readFileSync(file(k),'utf8')
const crlf=()=>{for(const k of ['AGENTS.md',...fs.readdirSync(file('brain')).map(x=>'brain/'+x)])fs.writeFileSync(file(k),text(k).replace(/\r?\n/g,'\r\n'))}
const lock='brain/.brain-setup.lock'
const cases={
 'trava antiga é descartada'(){
  fs.mkdirSync(file(lock))
  const old=new Date(Date.now()-120000)
  fs.utimesSync(file(lock),old,old)
  assert.match(run('answer',1,'Ok').step,/Campo 2/)
  assert(!fs.existsSync(file(lock)))
 },
 'trava recente é respeitada'(){
  fs.mkdirSync(file(lock))
  assert.throws(()=>run('answer',1,'Ok'),/Outra sessão está gravando/)
  assert(fs.existsSync(file(lock)))
 },
 async 'interrupção na espera não deixa trava'(){
  const child=spawn(process.execPath,[script,dir,'answer','1'],{stdio:['pipe','ignore','ignore']})
  await new Promise(r=>setTimeout(r,800))
  child.kill()
  await once(child,'exit')
  assert(!fs.existsSync(file(lock)))
 },
 'CRLF do Git é aceito'(){
  for(let i=1;i<=5;i++)run('answer',i,'Teste '+i)
  run('approve',run('status').revision)
  crlf()
  assert.equal(run('init').state,'aprovado')
  assert.equal(run('answer',2,'Outro').state,'revisão')
 },
 'CLAUDE.md criado e preservado'(){
  assert.equal(text('CLAUDE.md'),'@AGENTS.md\n')
  fs.writeFileSync(file('CLAUDE.md'),'original')
  assert.equal(run('init').created.length,0)
  assert.equal(text('CLAUDE.md'),'original')
 },
 'senha e chave são recusadas'(){
  for(const s of ['ghp_'+'a'.repeat(36),'a senha: abc12345']){
   assert.throws(()=>run('answer',1,'Usar '+s),/senha ou chave/)
   for(const k of fs.readdirSync(file('brain')))assert(!text('brain/'+k).includes(s))
  }
  assert.match(run('answer',1,'Tela de login com senha e token').step,/Campo 2/)
 },
 'acento volta igual'(){
  const s='Organização: ação, às 10h — “guia” nº 1'
  assert.equal(run('answer',1,s).saved,s)
  assert(text('brain/briefing.md').includes('\n'+s+'\n'))
 },
 'campo com duas linhas é trocado inteiro'(){
  run('answer',1,'Linha A')
  fs.writeFileSync(file('brain/briefing.md'),text('brain/briefing.md').replace('Linha A','Linha A\nLinha B'))
  run('answer',1,'Nova')
  assert(!text('brain/briefing.md').includes('Linha B'))
  assert(text('brain/decisions.md').includes('Linha A Linha B'))
 },
 'resposta que imita título não quebra'(){
  run('answer',1,'## 2. Contexto')
  assert.match(run('answer',2,'Ok').step,/Campo 3/)
 },
 'campo apagado à mão não é aprovado'(){
  for(let i=1;i<=5;i++)run('answer',i,'Teste '+i)
  fs.writeFileSync(file('brain/briefing.md'),text('brain/briefing.md').replace('Teste 3',''))
  assert.throws(()=>run('approve',run('status').revision))
 }
}
let failed=0
for(const [name,fn] of Object.entries(cases)){
 dir=fs.mkdtempSync(path.join(os.tmpdir(),'brain test '))
 try{run('init');await fn();console.log('OK • '+name)}
 catch(e){failed++;console.log('FALHOU • '+name+' • '+String(e.message).split('\n').find(l=>/Error/.test(l)||l)?.slice(0,110))}
 finally{fs.rmSync(dir,{recursive:true,force:true})}
}
process.exitCode=failed?1:0
