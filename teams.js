import { h, button, icon, modal, menuButton, segments, shuffle, stepper, swap } from './ui.js'

const modes = ['Random', 'Balanced', 'As listed']

function ratingMap(state) {
  return new Map(state?.names.map((name, i) => [name, state.ratings?.[i] ?? 3]))
}

function total(group, ratings) {
  return group.reduce((sum, name) => sum + ratings.get(name), 0)
}

// Keep team sizes within one player. Give the highest-rated players to the
// weakest available teams, then swap pairs that bring two totals closer.
function balance(names, sizes, ratings, byAverage) {
  const groups = sizes.map(() => [])
  const sums = sizes.map(() => 0)
  const order = shuffle(names).sort((a,b) => ratings.get(b) - ratings.get(a))
  for (const name of order) {
    const open = groups.map((_,i) => i).filter(i => groups[i].length < sizes[i])
    const best = open.reduce((a,b) => sums[b] < sums[a] ? b : a)
    groups[best].push(name)
    sums[best] += ratings.get(name)
  }

  // Minimize squared totals. Divide each square by team size when
  // targeting equal averages, so an extra player isn't a disadvantage.
  while (true) {
    let best = 0
    let pair
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const m = byAverage ? sizes[i] : 1
        const n = byAverage ? sizes[j] : 1
        const gap = sums[i]*n - sums[j]*m
        if (2*Math.abs(gap) <= m+n) continue
        groups[i].forEach((a, ai) => groups[j].forEach((b, bi) => {
          const delta = ratings.get(a) - ratings.get(b)
          const improvement = delta * (2*gap - delta*(m+n)) / (m*n)
          if (improvement > best) {
            best = improvement
            pair = { i, j, ai, bi, a, b, delta }
          }
        }))
      }
    }
    if (!pair) return groups
    const {i,j,ai,bi,a,b,delta} = pair
    groups[i][ai] = b
    groups[j][bi] = a
    sums[i] -= delta
    sums[j] += delta
  }
}

function deal(names, count, mode, ratings, previous, byAverage) {
  const sizes = Array.from({length: count}, (_,i) => Math.ceil((names.length - i) / count))
  if (mode === 'Balanced') return balance(names, sizes, ratings, byAverage)
  const order = mode === 'Random' ? shuffle(names) : [...names]
  const groups = sizes.map(size => order.splice(0,size))
  if (mode === 'Random' && previous && names.length > count &&
      groups.every(team => previous.some(old => old.length === team.length && team.every(name => old.includes(name))))) {
    const first = groups[0][0]
    groups[0][0] = groups[1][0]
    groups[1][0] = first
  }
  return groups
}

function choices(labels, selected, choose) {
  const options = Object.fromEntries(labels.map(label=>[label,label]))
  const tabs = segments(options,selected,value=>{
    tabs.select(value)
    choose(value)
  })
  return tabs
}

function ratingRow(name, ratings) {
  const buttons = [1,2,3,4,5].map(value => {
    const item = button(value, () => {
      ratings.set(name, value)
      buttons.forEach(b => { b.ariaPressed = String(b === item) })
    }, 'team-rating')
    item.setAttribute('aria-label', name + ' skill ' + value)
    item.ariaPressed = String(value === (ratings.get(name) ?? 3))
    return item
  })
  return h('div','team-rating-row',h('strong','',name),h('div','team-scale',buttons))
}

// The same builder is used in the standalone tool and inside a game.
export function teamSetup(roster, last, onReady) {
  const ratings = ratingMap(last)
  let count = last?.groups.length ?? 2
  let size = 2
  let bySize = false
  let mode = last?.mode ?? 'Random'
  let byAverage = last?.byAverage ?? false
  const config = h('div','stack')
  const preview = h('p','muted center')
  const method = h('div','stack')

  function skills() {
    const {body,close} = modal('Skill estimates')
    const names = roster.names()
    if (names.length % count) {
      body.append(h('strong','','Balance uneven teams by'),
        choices(['Total skill','Average skill'], byAverage?'Average skill':'Total skill',
          value=>{byAverage = value==='Average skill'}))
    }
    body.append(h('p','muted','Rate each player from 1 (beginner) to 5 (expert).'),
      h('div','team-ratings',names.map(name=>ratingRow(name,ratings))),
      button('Done',close,'primary sheet-done'))
  }

  const skillButton = menuButton('sliders-horizontal','Skill estimates','Rate players from 1 to 5',skills)
  function summary() {
    const n = roster.names().length
    const small = Math.floor(n/count)
    const large = Math.ceil(n/count)
    preview.textContent = count+' teams of '+(small===large ? small : small+' or '+large)+
      (large===1?' player':' players')
  }
  function limits() {
    const n = roster.names().length
    const control = bySize
      ? stepper('Max per team',size,1,Math.ceil(n/2),value=>{
          size = value
          count = Math.ceil(n/size)
          summary()
        })
      : stepper('Teams',count,2,n,value=>{count=value;summary()})
    if (bySize) {
      size = control.value()
      count = Math.ceil(n/size)
    } else count = control.value()
    swap(config,control.el,preview)
    summary()
  }
  function describe() {
    const text = mode==='As listed'?'Keep players in list order.':'Shuffle players into even teams.'
    swap(method,mode==='Balanced' ? skillButton : h('p','center muted',text))
  }
  function generate() {
    const names = roster.names()
    const state = {
      mode, names, byAverage:byAverage && names.length%count!==0, temporary:roster.temporary(),
      labels: last?.labels?.length === count && !!last.temporary === roster.temporary() && names.length === last.names.length && names.every(name => last.names.includes(name))
        ? [...last.labels] : Array.from({length:count},(_,i)=>'Team '+(i+1)),
      ratings:names.map(name=>ratings.get(name)??3), history:[]
    }
    state.groups = deal(names,count,mode,ratingMap(state),null,state.byAverage)
    onReady(state)
  }
  limits()
  describe()
  const el = h('div','stack team-builder',
    choices(['Team count','Team size'],'Team count',selected=>{
      bySize = selected==='Team size'
      limits()
    }), config,
    choices(modes,mode,selected=>{
      mode=selected
      describe()
    }), method,button([icon('users',20),'Make teams'],generate))
  return {el,limits}
}

function editLabels(labels, index, apply) {
  const {body, close} = modal('Team names')
  const input = h('textarea')
  input.rows = Math.min(labels.length, 8)
  input.setAttribute('aria-label','Team names')
  input.value = labels.join('\n')
  const note = h('p','muted','One name per team, in order.')
  note.setAttribute('aria-live','polite')
  body.append(input,note,button('Save names',() => {
    const values = input.value.trim().split('\n').map(name => name.trim())
    if (values.length !== labels.length || values.some(v => !v || v.length > 40)) {
      note.textContent = 'Enter '+labels.length+' names, up to 40 characters each.'
      return
    }
    if (new Set(values.map(v => v.toLowerCase())).size !== values.length) {
      note.textContent = 'Use a different name for each team.'
      return
    }
    close()
    apply(values)
  }))
  input.focus()
  const start = labels.slice(0,index).reduce((sum,v) => sum+v.length+1, 0)
  input.setSelectionRange(start, start+labels[index].length)
}

export function teamBoard(state, onChange) {
  // Support teams made with the original generator.
  state.labels ??= state.groups.map((_,i) => 'Team ' + (i+1))
  state.mode ??= 'Random'
  state.history ??= state.previous ? [{groups: state.previous, labels: state.labels}] : []
  const ratings = ratingMap(state)
  const list = h('div','team-grid')
  const hint = h('p','muted')
  hint.setAttribute('aria-live','polite')
  let active

  function saveResult() {
    onChange(state)
    active = null
    render()
  }

  function change(groups, labels = state.labels) {
    state.history.push({groups: state.groups, labels: state.labels})
    if (state.history.length > 10) state.history.shift()
    state.groups = groups
    state.labels = labels
    saveResult()
  }

  function select(name, i, j) {
    if (!active || active.i === i) {
      active = active?.name === name ? null : {name,i,j}
      render()
      return
    }
    const groups = state.groups.map(team => [...team])
    groups[active.i][active.j] = name
    groups[i][j] = active.name
    change(groups)
  }

  function move(index) {
    const groups = state.groups.map(team => [...team])
    groups[active.i].splice(active.j, 1)
    groups[index].push(active.name)
    change(groups)
  }

  function render() {
    const canMove = active && state.groups[active.i].length > 1
    undo.disabled = !state.history.length
    hint.textContent = !active ? 'Tap a name to move or swap players.' :
      'Tap another team’s player to swap with '+active.name+'.' +
      (canMove ? '' : ' Each team needs at least one player.')
    swap(list,...state.groups.map((group,i) => {
      const rename = button([h('h3','',state.labels[i]), icon('pencil',16)], () => {
        editLabels(state.labels,i,labels => change(state.groups,labels))
      }, 'team-label')
      rename.setAttribute('aria-label','Rename '+state.labels[i])
      const members = group.map((name,j) => {
        const member = button(name, () => select(name,i,j), 'team-member')
        member.ariaPressed = String(active?.name === name)
        return h('li','',member)
      })
      return h('section','card team-sheet',rename,h('ul','',members),
        state.mode === 'Balanced' && h('div','team-total',state.byAverage
          ? 'Avg · '+(total(group,ratings)/group.length).toFixed(1)
          : 'Skill · '+total(group,ratings)),
        canMove && active.i !== i && button('Move here', () => move(i),'team-move'))
    }))
  }

  const undo = button([icon('undo-2',18),'Undo'], () => {
    Object.assign(state,state.history.pop())
    saveResult()
  },'secondary')
  const redraw = button([icon('shuffle',18),state.mode === 'Random' ? 'Shuffle again' : 'Rebalance'], () => {
    change(deal(state.names,state.groups.length,state.mode,ratings,state.groups,state.byAverage))
  }, 'secondary')

  render()
  return h('div','stack',h('div','row team-actions',state.mode!=='As listed' && redraw,undo),hint,list)
}
