// Rebuild the bracket from the seeds and completed matches. null is a bye,
// undefined is a player still to be decided. IDs always index state.names.
function seedOrder(entrants) {
  let order = [0,1]
  while (order.length < entrants.length) {
    const last = order.length * 2 - 1
    order = order.flatMap(i => [i, last-i])
  }
  return order.map(i => entrants[i] ?? null)
}

function pairs(ids) {
  const out = []
  for (let i = 0; i < ids.length; i += 2) out.push([ids[i],ids[i+1]])
  return out
}

export function matchWinner([a,b], target = 0, margin = 1) {
  if (Math.max(a,b) < target || Math.abs(a-b) < margin) return null
  return a > b ? 0 : 1
}

export function tournament(state) {
  const {names,results,format='single',side,qualifiers} = state
  let entrants = names.map((_,i) => i)
  const standings = entrants.map(id => ({id,wins:0,losses:0,scored:0,diff:0}))
  const stages = new Map()
  const games = []
  const data = {games,stages,standings}
  function round(stage,title,fixtures) {
    const matches = fixtures.map(([a,b]) => {
      if (a === null || b === null) {
        return {a,b,bye:true,winner:a === null ? b : a,loser:null}
      }
      const result = results[games.length]
      const winner = typeof result === 'number' ? result : result?.winner
      const loser = winner === undefined ? undefined : winner === a ? b : a
      const game = {a,b,winner,loser,points:result?.points,stage,title,index:games.length}
      games.push(game)
      return game
    })
    if (!stages.has(stage)) stages.set(stage,[])
    stages.get(stage).push({title,matches})
    return matches
  }

  if (format === 'league' || format === 'prelim') {
    const wheel = [...entrants]
    if (wheel.length % 2) wheel.push(null)
    const rounds = wheel.length-1
    for (let i = 0; i < rounds; i++) {
      const fixtures = []
      for (let j = 0; j < wheel.length/2; j++) {
        const pair = [wheel[j],wheel[rounds-j]]
        if (!pair.includes(null)) fixtures.push(pair)
      }
      const matches = round('Round robin','Round '+(i+1),fixtures)
      for (const m of matches) {
        if (m.winner === undefined) break
        standings[m.winner].wins++
        standings[m.loser].losses++
        const [a,b] = m.points ?? [0,0]
        standings[m.a].scored += a
        standings[m.b].scored += b
        standings[m.a].diff += a-b
        standings[m.b].diff += b-a
      }
      wheel.splice(1,0,wheel.pop())
    }
    standings.sort((a,b) => b.wins-a.wins || b.diff-a.diff || b.scored-a.scored || a.id-b.id)
    data.leagueSize = games.length
    if (results.length < games.length) return data
    if (format === 'league') {
      data.champion = standings[0].id
      data.runnerUp = standings[1].id
      return data
    }
    entrants = standings.slice(0,qualifiers).map(row => row.id)
  }

  const winners = matches => matches.map(m => m.winner)
  const losers = matches => matches.map(m => m.loser)
  const titleFor = n => ({2:'Final',4:'Semifinals',8:'Quarterfinals'})[n] || 'Round of '+n
  const double = format === 'double' || (format === 'prelim' && state.double)
  let upper = seedOrder(entrants)
  let lower = []
  let semifinals
  let lowerIndex = 0
  const consolation = []
  const won = new Set()
  while (upper.length > 1) {
    if (upper.length === 2 && !double) {
      if (semifinals && side === 'bronze') {
        data.third = round('Placement','Third place',[losers(semifinals)])[0].winner
      }
      if (side === 'consolation' && consolation.length > 1) {
        let field = seedOrder(consolation)
        while (field.length > 1) {
          field = winners(round('Consolation',titleFor(field.length),pairs(field)))
        }
        data.consolation = field[0]
      }
    }
    const main = round(double?'Winners':'Knockout',titleFor(upper.length),pairs(upper))
    if (upper.length === 4) semifinals = main
    for (const m of main) {
      if (m.bye || m.winner === undefined) continue
      if (!won.has(m.loser)) consolation.push(m.loser)
      won.add(m.winner)
    }
    upper = winners(main)
    if (!double) continue

    // Pair the survivors of each lower round with the opposite half of
    // the incoming losers, then halve that field before the next drop.
    const incoming = losers(main)
    if (!lower.length) lower = incoming
    else {
      incoming.reverse()
      const cross = lower.map((id,i) => [id,incoming[i]])
      lower = winners(round('Elimination','Round '+(++lowerIndex),cross))
    }
    if (lower.length > 1) {
      lower = winners(round('Elimination','Round '+(++lowerIndex),pairs(lower)))
    }
  }
  let final = games.at(-1)
  if (double) {
    final = round('Finals','Grand final',[[upper[0],lower[0]]])[0]
    // The undefeated finalist must lose twice, just like every other entrant.
    if (final.winner !== undefined && final.winner === lower[0]) {
      final = round('Finals','Reset final',[[upper[0],lower[0]]])[0]
    }
  }
  data.champion = final.winner
  data.runnerUp = final.loser
  return data
}
