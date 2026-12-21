import {
  h, button, icon, iconButton, modal, show, load, save, shuffle, stepper,
  menuButton, segments, confirmAction, swap
} from './ui.js'
import {teamSetup,teamBoard} from './teams.js'

const groups = load('groups', [])
let current = load('activeGroup')
let temporary = null
let last = load('teams')
let numberCount = load('playerCount')
let selection = load('attending')
const modes = new Map()

// Older team saves used numbered teams and had no separate player count.
if (last) {
  last.labels ??= last.groups.map((_,i) => 'Team '+(i+1))
  if (last.names.every((name,i)=>name==='Player '+(i+1))) numberCount ??= last.names.length
}

function remember(id) {
  current = id
  save('activeGroup',id === 'once' ? null : id)
  selection = null
  save('attending',null)
}

function selectedGroup() {
  return current === 'once' ? temporary : groups.find(group => group.id === current)
}

function groupPicker(choose, min, max) {
  const {page, close} = modal('My groups')
  function use(group) {
    remember(group?.id)
    choose(group)
    close()
  }

  function list() {
    const rows = []
    if (groups.length) {
      for (const group of groups) {
        const active = current === group.id
        const select = button([
          h('span','',h('strong','',group.title),h('small','',group.names.join(', '))),
          active && icon('check')
        ],() => use(group),'group-item')
        select.ariaPressed = String(active)
        rows.push(h('div','group-line',select,iconButton('pencil','Edit '+group.title,() => edit(group))))
      }
    }
    page('My groups',...rows,button([icon('plus'), 'New group'], () => edit()),
      h('p','muted','Groups are saved on this device. Pick one to use across games.'))
  }

  function edit(group) {
    const title = h('input')
    title.placeholder = 'Group name (optional)'
    title.autocomplete = 'off'
    title.maxLength = 45
    title.value = group?.title || ''
    title.setAttribute('aria-label','Group name')
    const names = h('textarea')
    names.rows = 6
    names.autocapitalize = 'words'
    names.spellcheck = false
    names.autocomplete = 'off'
    names.placeholder = 'Alex\nSam\nCharlie'
    names.value = group?.names.join('\n') || ''
    names.setAttribute('aria-label','Player names')
    const note = h('p','muted')
    note.setAttribute('aria-live','polite')
    function parse() {
      return names.value.split(/[\n,]+/).map(name => name.trim()).filter(Boolean)
    }
    const reorder = button([icon('list-ordered',18),'Reorder'],() => {
      const list = parse()
      const modalUI = modal('Player order')
      const rows = h('div','stack')
      function draw(focus) {
        rows.replaceChildren(...list.map((name,i) => {
          function move(to) {
            list.splice(i,1)
            list.splice(to,0,name)
            draw(to)
          }
          const up = iconButton('arrow-up','Move '+name+' up',()=>move(i-1))
          const down = iconButton('arrow-down','Move '+name+' down',()=>move(i+1))
          up.disabled = !i
          down.disabled = i === list.length - 1
          return h('div','between',h('strong','',i+1+'. '+name),h('div','stepper',up,down))
        }))
        rows.children[focus]?.scrollIntoView({block:'nearest'})
      }
      const shuffleList = button([icon('shuffle',18),'Shuffle'],()=>{
        list.splice(0,list.length,...shuffle(list))
        draw()
      },'secondary')
      const done = button('Done',()=>{
        names.value = list.join('\n')
        names.oninput()
        modalUI.close()
      })
      modalUI.body.append(rows,h('div','row order-actions',shuffleList,done))
      draw()
    },'secondary compact')
    names.oninput = () => {
      const count = parse().length
      reorder.disabled = count < 2
      note.textContent = count + (count === 1 ? ' player' : ' players')
    }
    names.oninput()
    function finish(once) {
      const roster = parse()
      if (roster.length < 1 || roster.length > 64 || roster.some(v => v.length > 40)) {
        note.textContent = 'Enter 1–64 names, up to 40 characters each.'
        return
      }
      if (new Set(roster.map(v=>v.toLowerCase())).size !== roster.length) {
        note.textContent = 'Give matching names a different initial or nickname.'
        return
      }
      if (once && (roster.length < min || roster.length > max)) {
        note.textContent = 'Use ' + min + '–' + max + ' players for this game.'
        return
      }
      const entry = {
        title: title.value.trim() || roster.slice(0,2).join(', ') + (roster.length>2?' +'+(roster.length-2):''),
        id: group?.id ?? Date.now(), names: roster
      }
      if (once) {
        entry.id = 'once'
        temporary = entry
      } else {
        const updated = groups.filter(g => g !== group)
        updated.unshift(entry)
        if (!save('groups',updated)) {
          note.textContent = 'Storage is unavailable. Allow site data to save groups.'
          return
        }
        groups.splice(0, groups.length, ...updated)
      }
      use(entry)
    }
    const actions = h('div','stack',button('Save & use', () => finish(false)))
    if (!group) actions.append(button('Use without saving',() => finish(true),'secondary'))
    if (group) actions.append(button('Delete group',() => {
      confirmAction('Delete group?',group.title,'Delete',() => {
        groups.splice(groups.indexOf(group),1)
        save('groups',groups)
        if (group.id === current) { remember(null); choose(null) }
        list()
      })
    },'plain'))
    page(group ? 'Edit group' : 'New group',title,h('strong','','One name per line or separate with commas'), names,h('div','between',note,reorder),actions)
    names.focus({preventScroll:true})
  }

  if (!groups.length) edit()
  else list()
}

// A roster describes who is here. Each game independently chooses how
// to use that roster. Never discard teams when switching to individual play.
function samePlayers(state, people) {
  return state && state.names.length===people.length && state.names.every(name=>people.includes(name))
}

function storeTeams(state) {
  last = state
  if (!state.temporary) save('teams',state)
}

export function players({min=2,max=64,count=4,onChange=()=>{},allowTeams=true,quick=false,home=false}={}) {
  const key = location.hash
  let group = selectedGroup()
  let number = Math.max(min,Math.min(max,numberCount ?? count))
  let attending, tooSmall
  let enabledTeams
  const minTeams = Math.max(2,min)
  function people() {
    return group ? [...attending] : Array.from({length:number},(_,i)=>'Player '+(i+1))
  }
  function resetRoster() {
    tooSmall = group?.names.length < min
    if (tooSmall) group = null
    if (group) {
      const subset = group.names.filter(name=>selection?.includes(name))
      attending = subset.length >= min ? subset : group.names.slice(0,max)
    }
    enabledTeams = null
  }
  resetRoster()
  function hasTeams() {
    return allowTeams && last?.groups.length >= minTeams &&
      !!last.temporary === (group?.id==='once') && samePlayers(last,people())
  }
  let mode = modes.get(key) ?? (quick ? 'quick' : 'individual')
  if (!allowTeams || (mode==='teams' && !hasTeams())) mode = 'individual'
  const isTeam = () => mode==='teams' && hasTeams()
  const names = () => isTeam() ? [...(enabledTeams ?? last.labels)] : people()
  const members = name => isTeam() ? last.groups[last.labels.indexOf(name)] ?? [] : []
  const roster = {names:people,temporary:()=>group?.id==='once'}
  const open = menuButton('users','Players','',()=>configure())
  const choices = quick ? {quick:'Quick play',individual:'Individuals',teams:'Teams'} :
    {individual:'Individuals',teams:'Teams'}
  const tabs = segments(choices,mode,value=>{
    if (value==='teams' && !hasTeams()) return configure(true)
    mode=value
    notify()
  })
  const el = h('div','stack player-control',open,allowTeams && !home && tabs)
  function refresh() {
    const n = people().length
    const info = [n+(n===1?' player':' players')]
    if (hasTeams()) info.push((enabledTeams ?? last.labels).length+' teams')
    if (group) info.push(group.title)
    if (tooSmall) info.push('Group needs '+min+' players')
    open.describe(info.join(' · '))
    tabs.select(mode)
  }
  function notify() {
    if (mode==='teams' && !hasTeams()) mode='individual'
    modes.set(key,mode)
    refresh()
    onChange(names().length)
    el.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function syncAttendance() {
    if (!group) {
      numberCount = number
      save('playerCount',number)
    }
    selection = group ? [...attending] : null
    if (!roster.temporary()) save('attending',selection)
  }
  function configure(wantsTeams=false) {
    const sheet = modal('Players')
    const done = button('Done',sheet.close,'primary sheet-done')
    function editTeams(review) {
      const sub = modal(review?'Edit teams':'Create teams')
      function setup(previous) {
        const builder = teamSetup(roster,previous,preview)
        sub.page('Create teams',h('p','muted',people().length+' players'),builder.el)
      }
      function preview(state) {
        sub.page('Team lineup',teamBoard(state,()=>{}),
          button('Team settings',()=>setup(state),'secondary'),
          button(home?'Save teams':'Use teams',()=>{
            storeTeams(state)
            enabledTeams = null
            syncAttendance()
            if (!home) mode = 'teams'
            notify()
            sub.close()
            sheet.close()
          },'primary sheet-done'))
      }
      if (review) preview(structuredClone(last))
      else setup()
    }
    function chooseGroup(next) {
      group=next
      resetRoster()
      notify()
      render()
    }

    function chips(labels, initial, minimum, change) {
      let selected = initial
      const buttons = labels.map(name=>button(name,()=>{
        selected = selected.includes(name) ? selected.filter(n=>n!==name) :
          labels.filter(n=>n===name || selected.includes(n))
        update()
        change(selected)
      },'chip'))
      function update() {
        buttons.forEach((b,i)=>{
          const active = selected.includes(labels[i])
          b.ariaPressed = String(active)
          b.disabled = active && selected.length<=minimum
        })
      }
      update()
      return h('div','chips',buttons)
    }
    function render() {
      const config = h('div','stack')
      const title = h('strong')
      let teamView
      function changed() {
        enabledTeams=null
        syncAttendance()
        notify()
        update()
      }
      function update() {
        if (group) title.textContent = group.title+' · '+attending.length+' playing'
        if (!allowTeams) return
        const ready = hasTeams()
        const view = ready ? 'lineup' : people().length>=minTeams ? 'create' : 'minimum'
        if (teamView===view) return
        teamView = view
        const controls = []
        if (view!=='minimum') {
          controls.push(menuButton('network',ready?'Edit teams':'Create teams',
            ready ? last.labels.join(' · ') : 'Random, balanced or in list order',()=>editTeams(ready)))
        }
        if (ready && !home) {
          if (last.labels.length>minTeams) controls.push(h('p','muted','Tap a team to sit it out.'),
            chips(last.labels,enabledTeams ?? last.labels,minTeams,value=>{
              enabledTeams=value
              notify()
            }))
          if (wantsTeams) controls.push(button('Use teams',()=>{mode='teams';notify();sheet.close()}))
        }
        if (view==='minimum') controls.push(h('p','muted','Choose at least '+minTeams+' players for teams.'))
        swap(config,...controls)
      }
      const selector = group
        ? h('div','stack',title,group.names.length>min && h('p','muted','Tap a player to sit them out.'),
          chips(group.names,attending,min,value=>{attending=value;changed()}))
        : stepper('Players',number,min,max,value=>{number=value;changed()}).el
      const groupButton = button([icon('users',18),group?'Groups':'Use names'],()=>groupPicker(chooseGroup,min,max),'secondary')
      const controls = h('div','row',groupButton,group && button('Use numbers',()=>{
        remember(null)
        chooseGroup(null)
      },'plain'))
      update()
      sheet.page('Players',
        tooSmall && h('p','muted','This group needs at least '+min+' players. Using numbers for now.'),
        selector,controls,allowTeams && config,done)
    }
    render()
  }
  refresh()
  return {el,names,members,temporary:roster.temporary,configure,mode:()=>mode,syncAttendance}
}

export function openPlayers() {
  players({min:1,home:true}).configure()
}

export function teams() {
  const roster = players({allowTeams:false,count:6})
  const builder = teamSetup(roster,last,results)
  roster.el.addEventListener('change',builder.limits)
  function setup() {
    show(roster.el,
      last && button([icon('history',18),'View last teams'],()=>results(last),'secondary'),
      builder.el)
  }
  function results(state) {
    if (samePlayers(state,roster.names())) roster.syncAttendance()
    storeTeams(state)
    const board = teamBoard(state,storeTeams)
    const launch = (title,id,symbol) => button([icon(symbol,19),title],()=>{
      // A direct launch requests team mode only for its destination.
      if (!!state.temporary !== roster.temporary() || !samePlayers(state,roster.names())) {
        const source = groups.find(g=>state.names.every(n=>g.names.includes(n)))
        if (source && !state.temporary) remember(source.id)
        else if (!state.temporary && state.names.every((n,i)=>n==='Player '+(i+1))) {
          remember(null)
          numberCount=state.names.length
          save('playerCount',numberCount)
        } else {
          temporary={id:'once',title:'Players',names:state.names}
          remember('once')
        }
        selection=[...state.names]
        if (current!=='once') save('attending',selection)
      }
      modes.set('#'+id,'teams')
      location.hash=id
    },id==='bracket'?'primary':'secondary')
    show(board,launch('Start tournament','bracket','trophy'),launch('Keep score','scores','plus'),
      h('div','row',launch('Charades','charades','timer'),launch('Debate','debate','users')),
      button('Team options',setup,'plain options'))
  }
  setup()
}
