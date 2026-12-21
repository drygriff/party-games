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

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const easing = 'cubic-bezier(.2,.75,.25,1)'

// Animate only incoming content. A previous player's answer must never
// survive as an outgoing layer, even during a fast handoff.
export function slide(node, back = false) {
  if (reduced.matches || !node.isConnected) return
  node.getAnimations().filter(a=>a.id==='slide').forEach(a=>a.cancel())
  node.animate([
    { transform: 'translateX('+(back ? '-' : '')+'min(18vw, 95px))', opacity: .16 },
    { transform: 'none', opacity: 1 }
  ], {id:'slide', duration:265, easing})
}

// Change an options panel in place without moving the page's scroll anchor.
export function swap(panel, ...children) {
  const before = panel.offsetHeight
  panel.getAnimations().filter(a=>a.id==='resize').forEach(a=>a.cancel())
  panel.replaceChildren(...children.flat().filter(child=>child!=null && child!==false))
  if (reduced.matches || !panel.isConnected) return
  const after = panel.offsetHeight
  if (before && after && before!==after) {
    panel.animate([{height:before+'px',overflow:'clip'}, {height:after+'px',overflow:'clip'}],
      {id:'resize',duration:240,easing})
  }
  slide(panel)
}

export function menuButton(symbol, title, description, open) {
  const caption = h('small','',description)
  const el = button([h('span','menu-icon',icon(symbol)),
    h('span','menu-copy',h('strong','',title),caption),icon('chevron-right',20)],open,'menu-row')
  el.setAttribute('aria-haspopup','dialog')
  el.describe = value => {
    if (caption.textContent!==value) swap(caption,value)
  }
  return el
}

export function popup(title, content, symbol='list-ordered') {
  return button([icon(symbol,19),title],()=>{
    const {body} = modal(title)
    body.append(...[typeof content==='function' ? content() : content].flat())
  },'plain')
}

export function segments(values, initial, onChange) {
  const buttons = Object.entries(values).map(([key,text])=>{
    const b = button(text,()=>{
      if (b.ariaPressed!=='true') onChange(key)
    },'segment')
    b.dataset.value = key
    return b
  })
  const el = h('div','segments',buttons)
  el.style.setProperty('--count',buttons.length)
  el.select = key => {
    buttons.forEach((b,i)=>{
      const active = b.dataset.value===key
      b.ariaPressed=String(active)
      if (active) el.style.setProperty('--position',i)
    })
  }
  el.select(initial)
  return el
}

export function show(...children) {
  const view = document.querySelector('#view')
  view.replaceChildren(...children.flat(Infinity).filter(child => child != null && child !== false))
  // Use one color per handoff, independent of the secret or role.
  const card = view.querySelector('.tint:not(.hold):has(.prompt), .choice.tint')
  if (card && !card.style.getPropertyValue('--accent') && !card.classList.contains('rank-current')) {
    card.style.setProperty('--accent',nextColor())
  }
  slide(view,view.classList.contains('home'))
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
    el.describe(active.size ? selected().join(' · ') : 'All categories')
    all.ariaPressed = String(!active.size)
    chips.forEach((chip,i) => { chip.ariaPressed = String(active.has(keys[i])) })
  }
  const el = menuButton('tags','Categories','All categories',()=>{
    const {body,close} = modal('Categories')
    body.append(h('p','muted','Choose as many as you like.'),h('div','chips',all,chips),
      button('Done',close,'primary sheet-done'))
  })
  update()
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

let dialogId = 0
export function modal(title) {
  const dialog = h('dialog')
  const body = h('div','stack sheet-body')
  const heading = h('h2','',title)
  const close = () => dialog.close()
  const top = h('div','between sheet-top',heading,iconButton('x','Close',close))
  heading.id = 'modal-title-' + ++dialogId
  dialog.setAttribute('aria-labelledby', heading.id)
  dialog.append(top,body)
  dialog.onclose = () => {
    // Leave time for the native dialog's display/overlay exit transition.
    setTimeout(()=>dialog.remove(), reduced.matches ? 0 : 210)
  }
  document.body.append(dialog)
  dialog.showModal()
  function page(title,...children) {
    heading.textContent = title
    swap(body,...children)
    dialog.scrollTop = 0
  }
  return {body, heading, close, page}
}

export function confirmAction(title, message, action, callback) {
  const {body,close} = modal(title)
  body.append(h('p','',message),h('div','row',button('Cancel',close,'secondary'),
    button(action,() => { close(); callback() })))
}
