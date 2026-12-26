import assert from 'node:assert/strict'
import {applyOverrides} from './overrides.mjs'
const head='id,alias_of,year,genres,publishers,source\n'
const make=()=>new Map([['Game',[new Set(['1991']),new Set(['action game']),new Set()]]])
for(const year of ['1991','1993']) {
  const g=make()
  g.get('Game')[0]=new Set([year])
  applyOverrides(g,head+'GameEs,Game,,,,index\nGame,,,Platform|Puzzle,"Foo, Inc.",playtest\nExtra,,1992,Racing,,review')
  assert.deepEqual([...g.get('GameEs')[0]],[year])
  assert.deepEqual([...g.get('GameEs')[1]],['Platform','Puzzle'])
  assert.deepEqual([...g.get('GameEs')[2]],['Foo, Inc.'])
  assert(g.has('Extra'))
}
for(const bad of ['a,b,,,,index','a,a,,,,index','Game,Game,,,,index','a,,,Racign,,review','a,,,Racing,,','a,,,Arcade,,test\nA,,,FPS,,test','a,b,,,,test\nb,Game,,,,test','a,Game,,Platform,,test']) {
  assert.throws(()=>applyOverrides(make(),head+bad),bad)
}
console.log('PASS overrides: precedence, aliases, additions, validation')
