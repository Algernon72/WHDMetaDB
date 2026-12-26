import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'

const games = new Map()
async function query(pattern) {
  const q = 'SELECT DISTINCT ?id ?value WHERE { ?game wdt:P12225 ?id . '+pattern+' }'
  const url = 'https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q)
  for(let i=0;i<3;i++){
    const r=await fetch(url,{headers:{'User-Agent':'WHDMetaDB/1.0 (https://github.com/Algernon72/WHDMetaDB)'},signal:AbortSignal.timeout(90000)})
    if(r.ok) return (await r.json()).results.bindings
    if(i===2 || (r.status!==429 && r.status<500)) throw Error('Wikidata HTTP '+r.status)
    const retry=r.headers.get('retry-after')
    await delay(Math.max(30000,Number(retry)*1000 || Date.parse(retry)-Date.now() || 0))
  }
}
for(const {id} of await query('')) games.set(id.value,[new Set(),new Set(),new Set()])
for(const [i,p] of [
 'p:P577 ?s . ?s ps:P577 ?d ; pq:P400 wd:Q100047 . BIND(YEAR(?d) AS ?value)',
 'wdt:P136 ?v . ?v rdfs:label ?value FILTER(LANG(?value)="en")',
 'p:P123 ?s . ?s ps:P123 ?v ; pq:P400 wd:Q100047 . ?v rdfs:label ?value FILTER(LANG(?value)="en")'
].entries()){
  const rows=await query('?game '+p)
  for(const {id,value} of rows) if(value) games.get(id.value)?.[i].add(value.value)
  console.log(i,rows.length)
}
console.log(games.size,[...games.keys()].filter(k=>!/^[\w.-]+$/.test(k)).slice(0,20))

const header='id,year,genres,publishers'
const fixes=fs.readFileSync('overrides/corrections.csv','utf8').trim().split(/\r?\n/)
assert.equal(fixes.shift(),header)
for(const line of fixes){
  const cells=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s=>s.replace(/^"(.*)"$/,'$1').replaceAll('""','"'))
  assert.equal(cells.length,4)
  const id=cells.shift()
  if(!games.has(id)) games.set(id,[new Set(),new Set(),new Set()])
  cells.forEach((v,i)=>{if(v) games.get(id)[i]=new Set(v==='-'?[]:v.split('|'))})
}
const rows=[...games.keys()].sort().map(id=>{
  const [years,g,p]=games.get(id)
  return [id,[...years].sort()[0]||'',[...g].sort(),[...p].sort()]
})
const dict=i=>[...new Set(rows.flatMap(r=>r[i]))].sort()
const genres=dict(2), pubs=dict(3)
const chunks=[]
function byte(n){assert(Number.isInteger(n)&&n>=0&&n<=255);chunks.push(Buffer.from([n]))}
function word(n){const b=Buffer.alloc(2);b.writeUInt16BE(n);chunks.push(b)}
function str(s){assert(s&&!/[\0\r\n|]/.test(s));chunks.push(Buffer.from(s+'\0'))}
chunks.push(Buffer.from('WHD1'))
word(rows.length);word(genres.length);word(pubs.length)
genres.forEach(str);pubs.forEach(str)
const csv=[header]
for(const [id,y,g,p] of rows){
  assert(!y||/^\d{4}$/.test(y))
  str(id);word(Number(y));byte(g.length);g.forEach(v=>byte(genres.indexOf(v)))
  byte(p.length);p.forEach(v=>word(pubs.indexOf(v)))
  csv.push([id,y,g.join('|'),p.join('|')].map(v=>'"'+v.replaceAll('"','""')+'"').join(','))
}
const data=Buffer.concat(chunks)
const info={format:1,records:rows.length,withGenres:rows.filter(r=>r[2].length).length,withYear:rows.filter(r=>r[1]).length,withPublisher:rows.filter(r=>r[3].length).length,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')}
const version='database/version.txt'
const old=fs.existsSync(version)?JSON.parse(fs.readFileSync(version)):{}
for(const key of ['records','withGenres','withYear','withPublisher']) assert(info[key]>0 && info[key]>=(old[key]||0)*0.95,key)
assert(info.records>=2200 && info.withGenres>=1400)
info.updated=old.sha256===info.sha256?old.updated:new Date().toISOString()
console.log(info)
fs.writeFileSync('database/WHDMetadata.dat',data)
fs.writeFileSync('database/WHDMetadata.csv',csv.join('\n')+'\n')
fs.writeFileSync(version,JSON.stringify(info,null,2)+'\n')
import {mask,names} from './categories.mjs'

// Preserve the original dictionary and records. One big-endian mask per label.
assert.equal(names.length,18)
assert.equal(mask('puzzle-platformer'),(1<<7)|(1<<8))
assert.equal(mask('science fiction video game'),0)
const trailer=Buffer.alloc(genres.length*4)
genres.forEach((g,i)=>trailer.writeUInt32BE(mask(g),4*i))
const v2=Buffer.concat([Buffer.from('WHD2'),data.subarray(4),trailer])
const cats=rows.map(([id,,labels])=>{
  const bits=labels.reduce((b,l)=>b|mask(l),0)
  return [id,names.filter((_,i)=>bits&(1<<i)).join('|')]
})
const classified=cats.filter(r=>r[1]).length
assert(classified>1300)
const path='database/v2'
fs.mkdirSync(path,{recursive:true})
const manifest=path+'/version.txt'
const prior=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest)):{}
const hash=createHash('sha256').update(v2).digest('hex')
const meta={...info,format:2,classified,bytes:v2.length,sha256:hash,updated:prior.sha256===hash?prior.updated:new Date().toISOString()}
fs.writeFileSync(path+'/WHDMetadata.dat',v2)
fs.writeFileSync(manifest,JSON.stringify(meta,null,2)+'\n')
fs.writeFileSync(path+'/categories.csv','id,categories\n'+cats.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\n')+'\n')
console.log(meta)
