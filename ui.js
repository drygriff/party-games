export function h(tag, className = '', ...children) {
  const el = document.createElement(tag)
  el.className = className
  el.append(...children.flat(Infinity).filter(child => child != null && child !== false))
  return el
}

export function icon(name, size = 22) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', 'assets/icons.svg#' + name)
  svg.setAttribute('width', size)
  svg.setAttribute('height', size)
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('icon')
  svg.append(use)
  return svg
}

export function button(label, callback, className = 'primary') {
  const el = h('button', className, label)
  el.type = 'button'
  el.addEventListener('click', callback)
  return el
}

export function iconButton(name, title, callback) {
  const btn = button(icon(name), callback, 'round')
  btn.setAttribute('aria-label', title)
  btn.title = title
  return btn
}

const keyPrefix = 'dry-party:'
export function save(key, data) {
  try {
    localStorage.setItem(keyPrefix + key, JSON.stringify(data))
    return true
  } catch { return false }
}

export function load(key, fallback = null) {
  try { return JSON.parse(localStorage.getItem(keyPrefix + key)) ?? fallback }
  catch { return fallback }
}

export function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function deck(array) {
  let pile = [], last
  return () => {
    if (!pile.length) {
      pile = shuffle(array)
      if (pile.length > 1 && pile.at(-1) === last) pile.unshift(pile.pop())
    }
    return last = pile.pop()
  }
}

const colors = ['#bdebd7','#ffd693','#c9c1ff','#ffbdd1','#addfff','#ffe598']
let colorIndex = 0
export function nextColor() {
  return colors[colorIndex++ % colors.length]
}

const cleanups = new Set()
export function onLeave(callback) { cleanups.add(callback) }
export function leave() {
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close())
  for (const cleanup of cleanups) cleanup()
  cleanups.clear()
}

export function show(...children) {
  const view = document.querySelector('#view')
  view.replaceChildren(...children.flat(Infinity).filter(child => child != null && child !== false))
  // Use one color per handoff, independent of the secret or role.
  const card = view.querySelector('.tint:not(.hold):has(.prompt), .choice.tint')
  if (card && !card.style.getPropertyValue('--accent') && !card.classList.contains('rank-current')) {
    card.style.setProperty('--accent',nextColor())
  }
  view.focus({preventScroll:true})
  window.scrollTo(0, 0)
}

export function stepper(label, initial, min, max, onChange = () => {}) {
  let n = Math.min(max, Math.max(min, initial))
  const minus = iconButton('minus', 'Decrease ' + label, () => change(-1))
  const plus = iconButton('plus', 'Increase ' + label, () => change(1))
  const output = h('output')
  function update() {
    output.textContent = n
    minus.disabled = n <= min
    plus.disabled = n >= max
  }
  function change(delta) {
    n += delta
    update()
    onChange(n)
  }
  update()
  const el = h('div','between',h('strong','',label),h('div','stepper',minus,output,plus))
  return {el, value: () => n}
}

export function categories(bank) {
  const keys = Object.keys(bank)
  // An empty filter means the whole bank. Tap any combination to narrow it.
  const active = new Set()
  const selected = () => active.size ? keys.filter(key => active.has(key)) : keys
  const all = button('All', () => {
    active.clear()
    update()
  }, 'chip')
  const chips = keys.map(key => button(key, () => {
    if (active.has(key)) active.delete(key)
    else active.add(key)
    if (active.size === keys.length) active.clear()
    update()
  }, 'chip'))
  function update() {
    all.ariaPressed = String(!active.size)
    chips.forEach((chip,i) => { chip.ariaPressed = String(active.has(keys[i])) })
  }
  update()
  const el = h('section','stack', h('strong','','Categories'),h('div','chips',all,chips))
  return {el, selected, pool: () => selected().flatMap(k => bank[k])}
}

// The answer is only attached while pressed. Cancelling a touch, switching
// apps or leaving the page also covers the answer.
export function hold(secret, onReveal = () => {}, label = 'Hold to reveal') {
  const cover = h('span','cover',icon('eye',32),label)
  const answer = typeof secret === 'string' ? h('span','prompt',secret) : secret
  const panel = button(cover, () => {}, 'hold card tint')
  panel.style.setProperty('--accent',nextColor())
  function reveal() {
    if (panel.contains(answer)) return
    panel.replaceChildren(answer)
    panel.classList.add('pressing')
  }
  function hide() {
    if (!panel.contains(answer)) return
    panel.replaceChildren(cover)
    panel.classList.remove('pressing')
    if (panel.isConnected) onReveal()
  }
  panel.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    panel.setPointerCapture(event.pointerId)
    reveal()
  }
  panel.onlostpointercapture = panel.onpointerup = panel.onpointercancel = hide
  panel.oncontextmenu = event => event.preventDefault()
  panel.onkeydown = event => {
    if ([' ', 'Enter'].includes(event.key)) {
      event.preventDefault()
      if (!event.repeat) reveal()
    }
  }
  panel.onkeyup = panel.onblur = hide
  panel.addEventListener('conceal',hide)
  return panel
}

function conceal() {
  document.querySelectorAll('.hold.pressing').forEach(el => el.dispatchEvent(new Event('conceal')))
}
window.addEventListener('blur',conceal)
window.addEventListener('pagehide',conceal)
document.addEventListener('visibilitychange',conceal)

export function modal(title) {
  const dialog = h('dialog')
  const body = h('div','stack')
  const heading = h('h2','',title)
  const close = () => dialog.close()
  const top = h('div','between',heading,iconButton('x','Close',close))
  heading.id = 'modal-title-' + document.querySelectorAll('dialog').length
  dialog.setAttribute('aria-labelledby', heading.id)
  dialog.append(top,body)
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  return {body, heading, close}
}

export function confirmAction(title, message, action, callback) {
  const {body,close} = modal(title)
  body.append(h('p','',message),h('div','row',button('Cancel',close,'secondary'),
    button(action,() => { close(); callback() })))
}

const groups = load('groups', [])
let current = load('activeGroup')
let temporary = null
let teams = load('playingTeams')
let usingTeams = load('useTeams', false)

function useTeams(enabled) {
  usingTeams = enabled
  save('useTeams', enabled && !teams?.temporary)
}

// Keep the original group selected for individual games and the team editor.
export function publishTeams({groups, labels, temporary}) {
  teams = {id:'teams', title:'Teams', names:[...labels], groups:groups.map(g => [...g]), temporary}
  if (!temporary) save('playingTeams', teams)
  useTeams(true)
}

function remember(id) {
  useTeams(false)
  current = id
  save('activeGroup',id === 'once' ? null : id)
}

function selectedGroup() {
  return current === 'once' ? temporary : groups.find(group => group.id === current)
}

export function groupPicker(choose, min = 1, max = 64) {
  const {body, heading, close} = modal('My groups')
  function use(group) {
    remember(group?.id)
    choose?.(group)
    close()
  }

  function list() {
    heading.textContent = 'My groups'
    body.replaceChildren()
    if (groups.length) {
      for (const group of groups) {
        const active = current === group.id
        const select = button([
          h('span','',h('strong','',group.title),h('small','',group.names.join(', '))),
          active && icon('check')
        ],() => use(group),'group-item')
        select.ariaPressed = String(active)
        body.append(h('div','group-line',select,iconButton('pencil','Edit '+group.title,() => edit(group))))
      }
    }
    body.append(button([icon('plus'), 'New group'], () => edit()))
    if (current && !choose) body.append(button('Use player numbers', () => use(null),'secondary'))
    body.append(h('p','muted', 'Groups are saved on this device. Pick one to use in games with players.'))
  }

  function edit(group) {
    heading.textContent = group ? 'Edit group' : 'New group'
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
    const actions = h('div','stack',button(choose ? 'Save & use' : 'Save group', () => finish(false)))
    if (!group && choose) actions.append(button('Use without saving',() => finish(true),'secondary'))
    if (group) actions.append(button('Delete group',() => {
      confirmAction('Delete group?',group.title,'Delete',() => {
        groups.splice(groups.indexOf(group),1)
        save('groups',groups)
        if (group.id === current) { remember(null); choose?.(null) }
        list()
      })
    },'plain'))
    body.replaceChildren(title,h('strong','','One name per line or separate with commas'), names,h('div','between',note,reorder),actions)
    names.focus()
  }

  if (!groups.length) edit()
  else list()
}

export function players({min=2,max=64,count=4,onChange=()=>{},allowTeams=true,included}={}) {
  const el = h('section','stack')
  const available = allowTeams && teams?.names.length >= min
  let group = available && usingTeams ? teams : selectedGroup()
  let roster
  const numbers = stepper('Players',count,min,max,notify)
  function names() {
    return group ? [...roster] : Array.from({length:numbers.value()},(_,i) => 'Player '+(i+1))
  }
  function notify() {
    onChange(names().length)
    el.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function select(next) {
    group = next
    included = null
    render()
    notify()
  }
  function render() {
    el.replaceChildren()
    if (group?.names.length < min) {
      el.append(h('p','muted','This group needs at least '+min+' players. Using numbers for now.'))
      group = null
    }
    if (group) {
      roster = group.names.slice(0,max)
      if (included) {
        roster = roster.filter(name => included.includes(name))
        included = null
      }
      const heading = h('strong')
      const chips = group.names.map(name => button(name, () => {
        if (roster.includes(name)) roster = roster.filter(n => n !== name)
        else roster = group.names.filter(n => n === name || roster.includes(n))
        update()
        notify()
      },'chip'))
      function update() {
        heading.textContent = group.title + ' · ' + roster.length
        chips.forEach((chip,i) => {
          const active = roster.includes(group.names[i])
          chip.ariaPressed = String(active)
          chip.disabled = active ? roster.length <= min : roster.length >= max
        })
      }
      update()
      el.append(heading,h('div','chips',chips))
      if (group.names.length > max) el.append(h('p','muted','Choose up to '+max+' players.'))
    } else el.append(numbers.el)
    const options = h('div','row', button([icon('users',19),group?'Groups':'Use names'],() => groupPicker(select,min,max),'secondary'))
    if (group) options.append(button('Use numbers',() => {remember(null);select(null)},'plain'))
    if (available && group !== teams) {
      el.append(button([icon('users',18),'Use teams ('+teams.names.length+')'],()=>{
        useTeams(true)
        select(teams)
      },'secondary'))
    } else if (group && group === teams) {
      const lineup = h('details','lineup',h('summary','','Team members & roster'),
        group.names.map(name => h('div','',h('strong','',name+' · '),members(name).join(', '))))
      if (selectedGroup()) lineup.append(button('Use original players',()=>{
        useTeams(false)
        select(selectedGroup())
      },'secondary'))
      lineup.append(options)
      el.append(lineup)
      return
    }
    el.append(options)
  }
  render()
  function members(name) {
    return group?.groups?.[group.names.indexOf(name)] ?? []
  }
  return {el,names,members,temporary: () => group?.id === 'once' || !!group?.temporary}
}
