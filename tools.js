import { h, button, show, players, stepper, shuffle, save, load, icon } from './ui.js'

// One resumable session per tool. Starting another utility never clears it.
const sessions = new Map()
function remember(key, value) {
  sessions.set(key, value)
  if (!value.temporary) save(key, value)
}

function resume(key, label, render) {
  const state = sessions.get(key) ?? load(key)
  if (!state) return null
  return button(label, () => render(state), 'secondary')
}

function action(symbol, label, callback, variant = 'secondary') {
  return button(h('span', 'tool-action', icon(symbol, 18), label), callback, variant)
}

export function scores() {
  const roster = players({min: 1, count: 2})
  show(
    h('p', '', 'Add or subtract points as you play. Use player names, team names or just numbers.'),
    resume('scores', 'Resume scoreboard', scoreboard),
    roster.el,
    button('Start new scoreboard', () => {
      const names = roster.names()
      scoreboard({ names, temporary: roster.temporary(), points: names.map(() => 0), history: [], step: 1 })
    })
  )
}

function scoreboard(state) {
  let undo
  let reset
  const { names, history } = state
  const amounts = [1, 5, 10]
  const steps = amounts.map(n => button(String(n), () => {
    state.step = n
    update()
  }, 'chip'))

  function change(fn) {
    history.push([...state.points])
    if (history.length > 100) history.shift()
    fn()
    update()
  }

  const counters = names.map((name, i) => {
    const pointButton = direction => button(
      icon(direction > 0 ? 'plus' : 'minus', 24),
      () => change(() => { state.points[i] += direction * state.step }),
      direction > 0 ? 'tool-point tool-add' : 'tool-point'
    )
    const total = h('output', 'tool-total')
    total.setAttribute('aria-label', name + ' score')
    const minus = pointButton(-1)
    const plus = pointButton(1)
    return { total, minus, plus, el: h('div', 'tool-counter',
      h('strong', '', name), minus, total, plus
    ) }
  })

  // Keep the rows and controls in place even during rapid taps.
  function update() {
    remember('scores', state)
    undo.disabled = !history.length
    reset.disabled = !state.points.some(Boolean)
    steps.forEach((el, i) => el.setAttribute('aria-pressed', amounts[i] === state.step))
    counters.forEach(({total, minus, plus}, i) => {
      total.value = state.points[i]
      minus.setAttribute('aria-label', 'Subtract ' + state.step + ' from ' + names[i])
      plus.setAttribute('aria-label', 'Add ' + state.step + ' to ' + names[i])
    })
  }

  undo = action('undo-2', 'Undo', () => {
    state.points = history.pop()
    update()
  })
  reset = action('rotate-ccw', 'Reset', () => change(() => state.points.fill(0)))
  update()
  show(
    h('div', 'chips tool-steps', h('span', 'eyebrow', 'Per tap'), steps),
    h('div', 'stack', counters.map(x => x.el)),
    h('div', 'row', undo, reset)
  )
}

export function teams() {
  let count
  const picker = h('div')
  function setLimit(n) {
    const previous = count?.value() ?? 2
    count = stepper('Teams', Math.min(previous, n), 2, n)
    picker.replaceChildren(count.el)
  }
  const roster = players({count: 6, onChange: setLimit})
  setLimit(roster.names().length)

  show(
    h('p', '', 'Split the group into random teams as evenly as possible.'),
    resume('teams', 'View last teams', teamList),
    roster.el,
    picker,
    action('shuffle', 'Make teams', () => {
      const names = roster.names()
      const n = Math.min(count.value(), names.length)
      teamList({ names, temporary: roster.temporary(), groups: deal(names, n), previous: null })
    }, 'primary')
  )
}

function deal(names, n, previous) {
  const groups = Array.from({length: n}, () => [])
  shuffle(names).forEach((name, i) => groups[i % n].push(name))

  // A redraw should change teammates, not just the order of the teams.
  if (previous && names.length > n &&
      groups.every(team => previous.some(old => team.every(name => old.includes(name))))) {
    const first = groups[0][0]
    groups[0][0] = groups[1][0]
    groups[1][0] = first
  }
  return groups
}

function teamList(state) {
  const { names, groups, previous } = state
  remember('teams', state)
  const redo = action('shuffle', 'Shuffle again', () => {
    teamList({ ...state, groups: deal(names, groups.length, groups), previous: groups })
  }, 'primary')
  const undo = action('undo-2', 'Undo', () => teamList({ ...state, groups: previous, previous: null }))
  undo.disabled = !previous

  show(
    h('div', 'row tool-team-actions', redo, undo),
    h('div', 'tool-teams', groups.map((team, i) =>
      h('section', 'card tool-team',
        h('h3', '', 'Team ' + (i + 1)),
        h('ul', '', team.map(name => h('li', '', name)))
      )
    ))
  )
}

export function bracket() {
  const roster = players()
  const random = h('input')
  random.type = 'checkbox'
  random.checked = true
  show(
    h('p', '', 'Play a single-elimination tournament. Tap each winner to move them to the next round.'),
    resume('bracket', 'Resume tournament', tournamentView),
    roster.el,
    h('label', 'tool-random', random, 'Shuffle players before seeding'),
    button('Start new tournament', () => {
      const names = roster.names()
      tournamentView({ names: random.checked ? shuffle(names) : names, temporary: roster.temporary(), results: [] })
    })
  )
}

// Mirror the seeds on each expansion so first-round byes are spread
// across the bracket. Shuffling the roster first makes the seeds random.
function tournament(size, results) {
  let slots = [0, 1]
  while (slots.length < size) {
    const last = 2 * slots.length - 1
    slots = slots.flatMap(seed => [seed, last - seed])
  }

  // Only the first round has byes. An empty slot in a later round
  // means a previous match still needs a winner.
  slots = slots.map(seed => seed < size ? seed : null)
  const rounds = []
  let played = 0
  let current
  while (slots.length > 1) {
    const matches = []
    const next = []
    for (let i = 0; i < slots.length; i += 2) {
      const a = slots[i]
      const b = slots[i + 1]
      const bye = !rounds.length && b === null
      const winner = bye ? a : results[played++] ?? null
      const match = { a, b, bye, winner }
      if (!current && winner === null) current = match
      matches.push(match)
      next.push(winner)
    }
    const title = ({2: 'Final', 4: 'Semifinals', 8: 'Quarterfinals'})[slots.length]
      ?? 'Round of ' + slots.length
    rounds.push({ title, matches })
    slots = next
  }
  return { rounds, current, champion: slots[0] }
}

function tournamentView(state) {
  const { names, results } = state
  remember('bracket', state)
  const { rounds, current, champion } = tournament(names.length, results)
  const pick = player => button(names[player], () => {
    results.push(player)
    tournamentView(state)
  }, 'secondary')

  const stage = current
    ? h('div', 'card tint center stack',
        h('p', 'eyebrow', rounds.find(r => r.matches.includes(current)).title +
          ' · Match ' + (results.length + 1) + '/' + (names.length - 1)),
        h('h2', '', 'Tap the winner'),
        pick(current.a), pick(current.b))
    : h('div', 'card tint center stack',
        h('div', '', icon('trophy', 40)),
        h('p', 'eyebrow', 'Champion'), h('h2', 'prompt', names[champion]))

  const undo = action('undo-2', 'Undo last match', () => {
    results.pop()
    tournamentView(state)
  })
  undo.disabled = !results.length

  function node(match) {
    function side(player) {
      const won = player !== null && player === match.winner
      const label = player === null ? (match.bye ? 'Bye' : 'TBD') : names[player]
      const side = h('div', won ? 'tool-winner' : '', label)
      if (won) side.setAttribute('aria-label', label + ' advances')
      return side
    }
    return h('div', 'tool-match',
      h('div', match === current ? 'tool-pair tool-current' : 'tool-pair',
        side(match.a), side(match.b)
      )
    )
  }
  const tree = h('div', 'tool-tree', rounds.map(round =>
    h('section', '', h('h3', '', round.title), round.matches.map(node))
  ))
  tree.tabIndex = 0
  tree.setAttribute('aria-label', 'Tournament bracket')
  show(
    stage,
    undo,
    current && rounds[0].matches.some(m => m.bye)
      ? h('p', 'muted', 'A bye means the player goes straight to the next round.')
      : null,
    rounds.length > 2 && h('p', 'muted center', 'Scroll sideways to see all rounds.'),
    tree
  )
  // Keep the active round visible without scrolling the whole page.
  const focus = tree.querySelector('.tool-current') ?? tree.lastElementChild
  tree.scrollLeft = Math.max(0, focus.getBoundingClientRect().right - tree.getBoundingClientRect().right + 10)
}
