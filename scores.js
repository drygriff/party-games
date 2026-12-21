import { h, button, icon, players, modal, confirmAction, load, save, show } from './ui.js'

const colors = ['#9ed8ff', '#ffafc9', '#ffdb70', '#95e4c6', '#cab7ff', '#ffb387']
let session

export function scores() {
  const roster = players({ min: 1, count: 2 })
  const previous = session ?? load('scores')
  show(
    h('p', '', 'Keep score for players or teams. Use Edit to enter scores directly.'),
    previous && button('Resume scoreboard', () => openBoard(previous), 'secondary'),
    roster.el,
    button('Start new scoreboard', () => {
      const names = roster.names()
      const members = names.map(roster.members)
      openBoard({ names, members, temporary: roster.temporary(), points: names.map(() => 0), history: [], step: 1 })
    })
  )
}

function openBoard(state) {
  session = state
  function remember() {
    if (!state.temporary) save('scores', state)
  }
  const amounts = [1, 5, 10]
  const steps = amounts.map(n => button(String(n), () => {
    state.step = n
    selectStep()
    board.setStep(n)
    remember()
  }, 'chip'))
  function selectStep() {
    steps.forEach((btn, i) => { btn.ariaPressed = String(amounts[i] === state.step) })
  }
  const board = makeBoard({ ...state, onChange: remember })
  selectStep()
  remember()
  show(
    h('div', 'chips score-steps', h('span', 'eyebrow', 'Per tap'), steps),
    board.el,
    state.members?.some(team => team.length) && h('details', 'lineup',
      h('summary', '', 'Team members'),
      state.names.map((name, i) => h('div', '', h('strong', '', name + ' · '), state.members[i].join(', '))))
  )
}

// A match owns its points array. Keep its scores and undo history separate
// from the standalone scoreboard, including when both screens are resumed.
export function scoreBlocks(options) {
  return makeBoard(options).el
}

function makeBoard({ names, points, onChange, min = Number.MIN_SAFE_INTEGER, history = [], step = 1 }) {
  const blocks = names.map((name, i) => {
    const total = h('output', 'score-total')
    total.setAttribute('aria-label', name + ' score')
    function adjust(delta) {
      const next = [...points]
      next[i] += delta
      change(next)
    }
    const minus = button(icon('minus', 24), () => adjust(-step), 'score-minus')
    const add = button(icon('plus', 26), () => adjust(step), 'score-add')
    const block = h('section', 'score-block',
      h('h3', '', name), total, h('div', 'score-buttons', minus, add))
    block.style.backgroundColor = colors[i % colors.length]
    return { block, total, minus, add }
  })

  function change(next) {
    if (next.every((value, i) => value === points[i])) return
    history.push([...points])
    if (history.length > 100) history.shift()
    apply(next)
  }

  function apply(next) {
    points.splice(0, points.length, ...next)
    render(true)
    onChange()
  }

  const undo = button([icon('undo-2', 18), 'Undo'], () => apply(history.pop()), 'secondary')
  const edit = button([icon('pencil', 18), 'Edit'], () => {
    editScores(names, points, min, change)
  }, 'secondary')
  const reset = button([icon('rotate-ccw', 18), 'Reset'], () => {
    confirmAction('Reset scores?', 'Return all scores to zero?', 'Reset', () => change(points.map(() => 0)))
  }, 'secondary')

  function render(animate = false) {
    undo.disabled = !history.length
    reset.disabled = !points.some(Boolean)
    blocks.forEach(({ total, minus, add }, i) => {
      const value = String(points[i])
      if (total.value !== value) {
        total.value = value
        total.style.setProperty('--digits', Math.max(3, value.length))
        if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          total.animate([{ transform: 'scale(.87)' }, { transform: 'scale(1)' }], {
            duration: 200, easing: 'cubic-bezier(.2,1.8,.4,1)'
          })
        }
      }
      minus.disabled = points[i] - step < min
      add.disabled = !Number.isSafeInteger(points[i] + step)
      minus.setAttribute('aria-label', 'Subtract ' + step + ' from ' + names[i])
      add.setAttribute('aria-label', 'Add ' + step + ' to ' + names[i])
    })
  }

  render()
  const grid = h('div', 'score-grid', blocks.map(item => item.block))
  const el = h('div', 'stack score-board', grid, h('div', 'score-tools', undo, edit, reset))
  return { el, setStep(n) { step = n; render() } }
}

function editScores(names, points, min, change) {
  const { body, close } = modal('Edit scores')
  const fields = names.map((name, i) => {
    const input = h('input')
    input.type = 'number'
    input.inputMode = min >= 0 ? 'numeric' : 'text'
    if (min !== Number.MIN_SAFE_INTEGER) input.min = min
    input.max = Number.MAX_SAFE_INTEGER
    input.required = true
    input.value = points[i]
    input.onfocus = () => input.select()
    body.append(h('label', 'score-field', h('strong', '', name), input))
    return input
  })
  const apply = button('Save scores', () => {
    for (const field of fields) {
      field.setCustomValidity(Number.isSafeInteger(field.valueAsNumber) ? '' : 'Use a whole number.')
      if (!field.reportValidity()) return
    }
    close()
    change(fields.map(field => field.valueAsNumber))
  })
  body.append(h('div', 'row', button('Cancel', close, 'secondary'), apply))
}
