import { h, button, players, stepper, shuffle, save, load, icon, show, modal, confirmAction } from './ui.js'
import { tournament, matchWinner } from './tournament.js'
import { scoreBlocks } from './scores.js'
import { generateFrom } from './teams.js'

let session = load('bracket')

const formats = {
  knockout:'Knockout',
  league:'Round robin',
  prelim:'Round robin + bracket'
}

function choose(labels, value, change) {
  const choices = Object.entries(labels).map(([id,text])=>{
    const b = button(text,()=>{
      choices.forEach(btn=>{btn.ariaPressed = String(btn===b)})
      change(id)
    },'chip')
    b.ariaPressed = String(value===id)
    return b
  })
  return h('div','chips',choices)
}

function toggle(text,checked,change) {
  const input = h('input')
  input.type = 'checkbox'
  input.checked = checked
  input.onchange = () => change(input.checked)
  return h('label','tool-check',input,text)
}

export function bracket() {
  let manualScoring = false
  const roster = players({onChange:()=>{
    if (!manualScoring && roster.members(roster.names()[0]).length && !score) {
      score = true
      updateScoring()
    }
    update()
  }})
  const config = h('div','stack')
  const scoring = h('div','stack')
  let format = 'knockout', side = 'none', qualifiers = 4
  let random = true, double = false, winByTwo = false
  let score = !!roster.members(roster.names()[0]).length
  const target = h('input')
  target.type = 'number'
  target.inputMode = 'numeric'
  target.placeholder = 'Optional'
  target.min = 1
  target.max = 99999
  function updateScoring() {
    scoring.replaceChildren(h('strong','','Match scoring'),
      choose({off:'Pick winners',on:'Keep score'},score?'on':'off',v=>{
        manualScoring = true
        score = v==='on'
        updateScoring()
      }))
    if (score) scoring.append(
      h('label','tour-target',h('span','','Points to win'),target),
      toggle('Win by two',winByTwo,v=>{winByTwo=v}),
      h('p','muted','Set a target for a win prompt, or leave it blank and finish matches manually.'))
  }
  function update() {
    const n = roster.names().length
    const roundRobin = format==='league' || format==='prelim'
    const lower = format!=='league' && double
    config.replaceChildren()
    if (roundRobin) {
      config.append(h('p','muted','Everyone plays everyone once · '+(n*(n-1)/2)+' matches. Ranked by wins, then point difference, points scored and seed.'))
    }
    if (format==='prelim') {
      qualifiers = Math.min(qualifiers,n)
      config.append(stepper('Advance to bracket',qualifiers,2,n,v=>{qualifiers=v;update()}).el)
    }
    if (format!=='league') {
      config.append(h('strong','','Bracket'),
        choose({single:'Single elimination',double:'Double elimination'},double?'double':'single',type=>{
          double = type==='double'
          update()
        }))
    }
    if (lower) {
      config.append(h('p','muted','Two losses knock you out. If the unbeaten finalist loses the grand final, play a reset final.'))
    } else if (format!=='league' && (format==='prelim'?qualifiers:n)>=4) {
      config.append(h('strong','','Placement games'),
        choose({none:'None',bronze:'Third place',consolation:'Consolation bracket'},side,v=>{
          side=v
          update()
        }))
      if (side!=='none') config.append(h('p','muted',side==='bronze'
        ? 'The two semifinal losers play for third.'
        : 'Everyone who loses their first bracket match enters a separate knockout for the consolation title.'))
    } else side='none'
    config.append(toggle('Shuffle seeds',random,v=>{random=v}))
  }

  function start() {
    if (score && !target.reportValidity()) return
    const names = random ? shuffle(roster.names()) : roster.names()
    const state = {
      names, members:names.map(name=>roster.members(name)),
      format:format==='knockout' ? (double?'double':'single') : format,
      qualifiers, double, side, score,
      target:score ? Number(target.value) : 0, margin:winByTwo?2:1,
      temporary:roster.temporary(), results:[]
    }
    const launch = () => play(state)
    if (session && !state.temporary) {
      confirmAction('Replace tournament?', 'Starting a new tournament replaces the previous results on this device.', 'Start new', launch)
    } else launch()
  }
  update()
  updateScoring()
  show(
    session && button([icon('history',19),'Resume tournament'],()=>play(session),'secondary'),
    roster.el,
    button([icon('users',19),'Generate teams'],()=>generateFrom(roster),'plain'),
    h('section','stack tour-section',h('strong','','Format'),
      choose(formats,format,v=>{format=v;update()}),config),
    h('section','stack tour-section',scoring),
    button('Start tournament',start))
}

function play(state) {
  session = state
  const {names,results,margin=1,target=0} = state
  const data = tournament(state)
  const game = data.games[results.length]
  const {champion,runnerUp,third,consolation} = data
  const warning = h('p','muted')
  function persist() {
    const local = state.temporary || !save('bracket',state)
    warning.hidden = !local
    warning.textContent = local ? 'This tournament only lasts until this page is reloaded.' : ''
  }

  function result(winner, points) {
    results.push({winner,points})
    delete state.live
    play(state)
  }

  function undo() {
    confirmAction('Reopen last match?', 'Return to the previous match. Any points in the current match will be discarded.', 'Reopen', ()=>{
      delete state.pick
      const last = results.pop()
      if (last.points) state.live = {points:last.points,history:[]}
      else delete state.live
      play(state)
    })
  }

  function member(id) {
    const people = state.members?.[id]
    return people?.length ? h('small','',people.join(', ')) : null
  }

  function scoring() {
    state.live ??= {points:[0,0],history:[]}
    const {points,history} = state.live
    const ids = [game.a,game.b]
    const rule = [target && 'First to '+target,margin>1 && 'Win by two'].filter(Boolean).join(' · ')
    const finish = button('Finish match',confirm)
    const hint = h('p','center muted')
    function confirm() {
      const side = matchWinner(points,target,margin)
      if (side===null) return
      const winner = ids[side]
      const {body,close} = modal('Did '+names[winner]+' win?')
      body.append(h('h2','center prompt',points.join(' – ')),
        button('Confirm win',()=>{close();result(winner,points)}),
        button('Keep playing',close,'secondary'))
    }
    function update() {
      const win = matchWinner(points,target,margin)!==null
      finish.disabled = !win
      hint.textContent = rule || 'Finish when one side is ahead.'
      return win
    }
    // Once the group elects to keep playing, wait for a new winning
    // position before prompting again. Finish match stays available.
    let lastLeader = matchWinner(points,target,margin)
    const board = scoreBlocks({names:ids.map(id=>names[id]),points,history,min:0,onChange:()=>{
      persist()
      const leader = matchWinner(points,target,margin)
      if (update() && target && leader!==lastLeader) confirm()
      lastLeader = leader
    }})
    update()
    const lineup = ids.some(id=>state.members?.[id]?.length)
      ? h('div','row match-members',ids.map(id=>h('div','center',member(id)))) : null
    const bypass = button('Pick winner without score',()=>{
      confirmAction('Discard this score?', 'You can record a winner for this match without points.', 'Continue',()=>{
        delete state.live
        state.pick = true
        play(state)
      })
    },'plain')
    return [lineup,board,hint,finish,h('details','match-options',h('summary','','Match options'),bypass)]
  }

  function pick() {
    const winner = id => button(h('span','stack',names[id],member(id)),()=>{
      delete state.pick
      result(id,null)
    },'secondary')
    return [h('div','card stack center tint',h('h2','','Tap the winner'),winner(game.a),winner(game.b)),
      button('Keep score for this match',()=>{
        delete state.pick
        state.live = {points:[0,0],history:[]}
        play(state)
      },'secondary')]
  }

  function podium() {
    const place = (title,id) => id != null && h('div','stack',h('span','eyebrow',title),h('h3','',names[id]),member(id))
    return h('section','card tint stack center podium',icon('trophy',42),h('p','eyebrow','Champion'),
      h('h2','prompt',names[champion]),member(champion),
      place('Runner-up',runnerUp),place('Third place',third),place('Consolation winner',consolation))
  }

  const title = game && h('div','center',h('p','eyebrow',game.stage+' · Match '+(results.length+1)),h('h2','',game.title))
  const body = game ? (state.live || (state.score && !state.pick) ? scoring() : pick()) : [podium()]
  persist()
  show(title,...body,warning,
    results.length>0 && historyPanel(state,data),
    data.leagueSize && standings(state,data),
    ...[...data.stages].filter(([name])=>name!=='Round robin').map(([name,rounds])=>tree(names,name,rounds,game)),
    results.length>0 && button([icon('undo-2',18),'Undo last match'],undo,'plain'),
    button('Tournament options',bracket,'plain options'))
}

function standings(state,data) {
  const {names,format,qualifiers,results}=state
  const line = (values,cls='')=> h('div','tour-standing '+cls, values.map(value=>h('span','',value)))
  const table = h('div','tour-table',
    line(['Standings','W','L','+/−','Pts'],'tour-heading'),
    data.standings.map((row,index)=>line([(index+1)+'. '+names[row.id],row.wins,row.losses,row.diff,row.scored],
      format==='prelim' && index<qualifiers ? 'advancing':''))
  )
  const matches = data.games.slice(results.length,data.leagueSize)
  const schedule = h('details','',h('summary','','Upcoming matches'))
  schedule.ontoggle = ()=>{
    if (!schedule.open || schedule.childElementCount>1) return
    schedule.append(...matches.map(m=>h('div','match-line',h('small','',m.title),
      h('strong','',names[m.a]+' vs '+names[m.b]))))
  }
  return h('section','stack tour-section',
    h('h3','','Round robin · '+Math.min(results.length,data.leagueSize)+' / '+data.leagueSize),
    table,
    h('p','muted',(format==='prelim'?'Top '+qualifiers+' advance. ':'')+'Ties go to point difference, points scored, then initial seed.'),
    matches.length>0 && schedule)
}

function historyPanel(state,data) {
  const previous = data.games.slice(0,state.results.length).reverse()
  const list = h('div','stack')
  const panel = h('details','match-history',h('summary','','Match history ('+previous.length+')'),list)
  panel.ontoggle = ()=>{
    if (!panel.open || list.childElementCount) return
    list.append(...previous.map(m=>h('div','match-line',
      h('small','muted','#'+(m.index+1)+' · '+m.stage+' · '+m.title),
      ...[m.a,m.b].map((id,i)=>h('div','between',h('span','',m.winner===id && '✓ ',state.names[id]),
        h('strong','',m.points?.[i] ?? (m.winner===id?'Won':'–')))))))
  }
  return panel
}

function tree(names,name,rounds,current) {
  function node(match) {
    function side(player,i) {
      const won = player!=null && player===match.winner
      const label = player === null ? 'Bye' : names[player] ?? 'TBD'
      return h('div',won?'between tool-winner':'between',h('span','',label),h('strong','',match.points?.[i]))
    }
    return h('div','tool-match',h('div',match===current?'tool-pair tool-current':'tool-pair',
      side(match.a,0),side(match.b,1)))
  }
  const connected = ['Winners','Knockout','Consolation'].includes(name)
  const grid = h('div',connected?'tool-tree':'tool-tree separate',rounds.map(round=>
    h('section','',h('h3','',round.title),round.matches.map(node))))
  grid.tabIndex = 0
  grid.setAttribute('aria-label',name+' bracket')
  requestAnimationFrame(()=>{
    const focus = grid.querySelector('.tool-current') ?? grid.lastElementChild
    grid.scrollLeft = Math.max(0,focus.getBoundingClientRect().right-grid.getBoundingClientRect().right+10)
  })
  return h('section','stack tour-section',h('h3','',name+' bracket'),grid)
}
