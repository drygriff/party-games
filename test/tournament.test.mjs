import test from 'node:test'
import assert from 'node:assert/strict'
import {tournament,matchWinner} from '../tournament.js'

function simulate(n, options, choose) {
  const state = {names:Array.from({length:n},(_,i)=>String(i)),results:[],...options}
  const losses = state.names.map(()=>0)
  let data
  const pairs = new Set()
  while (true) {
    data = tournament(state)
    if (data.champion !== undefined) break
    const game = data.games[state.results.length]
    const {a,b,stage} = game
    assert(a>=0 && a<n && b>=0 && b<n && a!==b)
    if (stage==='Round robin') {
      const key = [a,b].sort().join()
      assert(!pairs.has(key))
      pairs.add(key)
    }
    const first = choose(game)
    if (stage !== 'Round robin') losses[first ? b : a]++
    state.results.push({winner:first?a:b,points:first?[3,0]:[0,3]})
    assert(state.results.length <= n*n)
  }
  assert.equal(data.games.length,state.results.length)
  return {...data,losses}
}

test('double elimination with byes and grand final resets',()=>{
  for (let n=2;n<=64;n++) {
    for (const choose of [()=>true,()=>false,g=>g.index%3===1]) {
      const {losses,champion} = simulate(n,{format:'double'},choose)
      assert(losses[champion]<2)
      losses.forEach((loss,i)=>{if(i!==champion) assert.equal(loss,2)})
    }
  }
})

test('round robin, qualifiers and both placement formats',()=>{
  for (let n=4;n<=15;n++) {
    assert.equal(simulate(n,{format:'league'},()=>true).games.length,n*(n-1)/2)
    for (const double of [false,true]) {
      const result = simulate(n,{format:'prelim',qualifiers:4,double},g=>g.index%2)
      assert(result.standings.slice(0,4).some(row=>row.id===result.champion))
      assert.equal(result.games.length,n*(n-1)/2+(double?6 + Number(result.games.at(-1).title==='Reset final'):3))
    }
    const bronze = simulate(n,{side:'bronze'},()=>true)
    assert.equal(bronze.games.length,n)
    assert.equal(new Set([bronze.champion,bronze.runnerUp,bronze.third]).size,3)
    const plate = simulate(n,{side:'consolation'},()=>false)
    assert(Number.isInteger(plate.consolation))
    assert.notEqual(plate.champion,plate.consolation)
  }
})

test('target and win by two',()=>{
  assert.equal(matchWinner([10,9],11,2),null)
  assert.equal(matchWinner([11,10],11,2),null)
  assert.equal(matchWinner([11,11],11,2),null)
  assert.equal(matchWinner([12,10],11,2),0)
  assert.equal(matchWinner([12,14],11,2),1)
})

test('prelim standings seed the playoff by wins, difference, points and seed',()=>{
  const state = {names:['A','B','C'],format:'prelim',qualifiers:2,results:[
    {winner:1,points:[8,6]}, {winner:2,points:[4,8]}, {winner:0,points:[8,5]}
  ]}
  const {standings,games} = tournament(state)
  assert.deepEqual(standings.map(row=>row.id),[2,1,0])
  assert.deepEqual([games[3].a,games[3].b],[2,1])
  const tied = tournament({...state,results:[1,2,0].map(winner=>({winner}))})
  assert.deepEqual(tied.standings.map(row=>row.id),[0,1,2])
})

test('resume original winner-only bracket with non-power-of-two seeds',()=>{
  const {games} = tournament({names:['A','B','C','D','E'],results:[4,0]})
  assert.deepEqual(games.map(m=>[m.a,m.b]),[[3,4],[0,4],[1,2],[0,undefined]])
})
