import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'brain test '))
const run=(op,arg='',input='')=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./brain.mjs',import.meta.url)),dir,op,String(arg)],{input,stdio:'pipe'}))
try{
 assert.equal(run('init').created.length,8)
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
