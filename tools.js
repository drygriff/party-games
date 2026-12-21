import {players} from './players.js'
import {h,button,popup,menuButton,segments,swap,stepper,shuffle,save,load,icon,show,modal,confirmAction} from './ui.js'
import {tournament,matchWinner} from './tournament.js'
import {scoreBlocks} from './scores.js'

let session = load('bracket')

function toggle(text,checked,change) {
  const input = h('input')
  input.type = 'checkbox'
  input.checked = checked
  input.onchange = () => change(input.checked)
  return h('label','tool-check',input,text)
}

function placementAllowed(settings,n) {
  return !settings.double && settings.format!=='league' &&
    (settings.format==='prelim' ? Math.min(n,settings.qualifiers) : n)>=4
}

function formatMenu(settings,n,apply) {
  const draft = {...settings}
  const {body,close} = modal('Tournament format')
  const options = h('div','stack')
  const tabs = segments({knockout:'Knockout',league:'Round robin',prelim:'Both'},draft.format,key=>{
    tabs.select(key)
    draft.format = key
    update()
  })
  const type = segments({single:'Single elimination',double:'Double elimination'},
    draft.double?'double':'single',key=>{
      type.select(key)
      draft.double=key==='double'
      placement()
    })
  const extra = h('div','stack')
  const side = segments({none:'None',bronze:'Third place',consolation:'Consolation'},draft.side,key=>{
    side.select(key)
    draft.side = key
    explain()
  })
  const explanation = h('p','muted')
  function explain() {
    swap(explanation, {
      none:'One loss ends a player’s run.',
      bronze:'The semifinal losers play for third place.',
      consolation:'Players who lose their first bracket match enter a separate consolation bracket.'
    }[draft.side])
  }
  function placement() {
    if (draft.double) {
      swap(extra,h('p','muted','Two losses knock you out. If the unbeaten finalist loses the grand final, play a reset final.'))
    } else if (placementAllowed(draft,n)) {
      explain()
      swap(extra,h('strong','','Placement games'),side,explanation)
    } else {
      swap(extra,h('p','muted','Third place and consolation games need at least four bracket entrants.'))
    }
  }
  function update() {
    const content = []
    if (draft.format!=='knockout') {
      const fixtures = n*(n-1)/2
      const description = draft.format==='league'?'Top of the table wins.':'Standings seed the knockout bracket.'
      content.push(h('p','muted','Everyone plays everyone once ('+fixtures+' '+(fixtures===1?'match':'matches')+'). '+description))
    }
    if (draft.format==='prelim') {
      content.push(stepper('Advance to bracket',draft.qualifiers,2,n,value=>{
        const before = placementAllowed(draft,n)
        draft.qualifiers=value
        if (before!==placementAllowed(draft,n)) placement()
      }).el)
    }
    if (draft.format!=='league') {
      placement()
      content.push(h('strong','','Bracket'),type,extra)
    }
    swap(options,...content)
  }
  update()
  body.append(tabs,options,toggle('Shuffle seeds',draft.random,v=>{draft.random=v}),
    button('Done',()=>{apply(draft);close()},'primary sheet-done'))
}

function scoringMenu(settings,apply) {
  const {body,close} = modal('Match scoring')
  const draft = {...settings}
  const input = h('input')
  input.type = 'number'
  input.inputMode = 'numeric'
  input.placeholder = 'Optional'
  input.min = 1
  input.max = 99999
  input.value = settings.target || ''
  const points = h('label','tour-target',h('strong','','Points to win'),input)
  const margin = toggle('Win by two',draft.margin===2,value=>{draft.margin=value?2:1})
  const options = h('div','stack')
  const tabs = segments({off:'Pick winners',on:'Keep score'},draft.score?'on':'off',key=>{
    tabs.select(key)
    draft.score = key==='on'
    update()
  })
  function update() {
    if (draft.score) swap(options,points,margin,h('p','muted','Set a target for a win prompt, or leave it blank and finish matches manually.'))
    else swap(options,h('p','muted','Tap the winner after each match. You can still keep score for individual matches.'))
  }
  update()
  body.append(tabs,options,button('Done',()=>{
    if (draft.score && !input.reportValidity()) return
    draft.target = Number(input.value)
    apply(draft)
    close()
  }))
}

export function bracket() {
  const roster = players({onChange:refresh})
  let format = {format:'knockout',side:'none',qualifiers:4,double:false,random:true}
  let rules = {score:true,target:0,margin:1}
  const formatRow = menuButton('trophy','Format','',()=>formatMenu(format,roster.names().length,draft=>{
    format = draft
    refresh()
  }))
  formatRow.classList.add('format-row')
  const scoringRow = menuButton('flag','Match scoring','',()=>scoringMenu(rules,draft=>{
    rules = draft
    refresh()
  }))

  function refresh() {
    const n = roster.names().length
    const description = []
    if (format.format!=='knockout') description.push('Round robin')
    if (format.format==='prelim') description.push('Top '+Math.min(n,format.qualifiers))
    if (format.format!=='league') description.push(format.double?'Double elimination':'Single elimination')
    if (placementAllowed(format,n) && format.side!=='none') description.push(format.side==='bronze'?'Third place':'Consolation')
    formatRow.describe(description.join(' · '))
    const goal = rules.target?'First to '+rules.target:'Keep score'
    scoringRow.describe(rules.score?goal+(rules.margin===2?' · Win by two':''):'Pick winners')
  }

  function start() {
    const names = format.random ? shuffle(roster.names()) : roster.names()
    const state = {
      names, members:names.map(name=>roster.members(name)),
      format:format.format==='knockout' ? (format.double?'double':'single') : format.format,
      qualifiers:Math.min(names.length,format.qualifiers),double:format.double,
      side:placementAllowed(format,names.length)?format.side:'none',
      score:rules.score, target:rules.score?rules.target:0, margin:rules.score?rules.margin:1,
      temporary:roster.temporary(), results:[]
    }
    const launch = () => play(state)
    if (session && !state.temporary) {
      confirmAction('Replace tournament?', 'Starting a new tournament replaces the previous results on this device.', 'Start new', launch)
    } else launch()
  }

  refresh()
  show(
    session && button([icon('history',19),'Resume tournament'],()=>play(session),'secondary'),
    roster.el,formatRow,scoringRow,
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
    const bypass = button('Match options',()=>{
      const panel = modal('Match options')
      panel.body.append(button('Pick winner without score',()=>{
        panel.close()
        confirmAction('Discard this score?', 'You can record a winner for this match without points.', 'Continue',()=>{
          delete state.live
          state.pick = true
          play(state)
        })
      },'secondary'))
    },'plain')
    return [lineup,board,hint,finish,bypass]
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
  const schedule = popup('Upcoming matches',()=>matches.map(m=>h('div','match-line',h('small','',m.title),
    h('strong','',names[m.a]+' vs '+names[m.b]))))
  return h('section','stack tour-section',
    h('h3','','Round robin · '+Math.min(results.length,data.leagueSize)+' / '+data.leagueSize),
    table,
    h('p','muted',(format==='prelim'?'Top '+qualifiers+' advance. ':'')+'Ties go to point difference, points scored, then initial seed.'),
    matches.length>0 && schedule)
}

function historyPanel(state,data) {
  const previous = data.games.slice(0,state.results.length).reverse()
  return popup('Match history ('+previous.length+')',()=>previous.map(m=>h('div','match-line',
    h('small','muted','#'+(m.index+1)+' · '+m.stage+' · '+m.title),
    ...[m.a,m.b].map((id,i)=>h('div','between',h('span','',m.winner===id && '✓ ',state.names[id]),
      h('strong','',m.points?.[i] ?? (m.winner===id?'Won':'–')))))),'history')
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
