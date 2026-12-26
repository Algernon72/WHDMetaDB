import assert from 'node:assert/strict'
import { mask } from './categories.mjs'

// Single-line CSV with doubled quotes. Reject malformed edits before writing files.
function fields(line) {
  const values=[]
  let rest=line+','
  while(rest) {
    const m=/^(?:"((?:[^"]|"")*)"|([^",]*)),/.exec(rest)
    assert(m,'Invalid CSV quoting: '+line)
    values.push((m[1]??m[2]).replaceAll('""','"').trim())
    rest=rest.slice(m[0].length)
  }
  assert.equal(values.length,6,'Wrong number of fields: '+line)
  return values
}

export function applyOverrides(games,text) {
  const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/)
  assert.equal(lines.shift(),'id,alias_of,year,genres,publishers,source')
  const seen=new Set(), aliases=new Map()
  for(const line of lines) {
    const [id,target,year,genres,pubs,source]=fields(line)
    assert(id && !/[\x00-\x1f|/\\:]/.test(id) && Buffer.byteLength(id)<102 && source,'Missing ID or source: '+line)
    assert(!seen.has(id.toLowerCase()),'Duplicate override: '+id)
    seen.add(id.toLowerCase())
    if(target) {
      assert(!year&&!genres&&!pubs,'An alias inherits all fields: '+id)
      aliases.set(id,target)
      continue
    }
    assert(year||genres||pubs,'Empty edit: '+id)
    assert(!year||year==='-'||/^(19|20|21)\d\d$/.test(year),'Bad year: '+id)
    const row=games.get(id)??[new Set(),new Set(),new Set()]
    for(const [i,value] of [year,genres,pubs].entries()) {
      if(!value)continue
      const items=value==='-'?[]:value.split('|').map(s=>s.trim())
      assert(items.every(s=>s && (i!==1 || mask(s))),'Unknown genre or empty value: '+line)
      row[i]=new Set(items)
    }
    games.set(id,row)
  }
  for(const [id,target] of aliases) {
    assert(games.has(target)&&!aliases.has(target),'Missing target or chained alias: '+id+' -> '+target)
    assert(!games.has(id),'Alias collides with a canonical ID: '+id)
    games.set(id,games.get(target))
  }
  return {edits:seen.size-aliases.size,aliases:aliases.size}
}
