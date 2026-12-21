import {h,button,icon,show,hold,confirmAction} from './ui.js'

export function sketch(word, next) {
  const canvas = h('canvas')
  canvas.width = canvas.height = 1000
  canvas.setAttribute('aria-label','Draw here')
  const ctx = canvas.getContext('2d')
  ctx.lineJoin = ctx.lineCap = 'round'
  let stroke
  const lines = []
  const undo = button([icon('undo-2',18),'Undo'],() => {
    lines.pop()
    ctx.clearRect(0,0,1000,1000)
    lines.forEach(line => {
      ctx.strokeStyle = line.color
      ctx.stroke(line.path)
    })
    undo.disabled = !lines.length
  },'secondary')
  undo.disabled = true
  const colors = ['#211d37','#df304d','#2774dc','#179262','#ffac1d']
  const palette = colors.map((color,i) => {
    const b = button(icon('check',20),() => select(i),'swatch')
    b.setAttribute('aria-label',['Black','Red','Blue','Green','Yellow'][i])
    b.style.background = color
    return b
  })
  let selected
  function select(i) {
    selected = colors[i]
    palette.forEach((b,j) => {b.ariaPressed = String(i===j)})
  }
  select(0)
  function point(e) {
    const box = canvas.getBoundingClientRect()
    return [(e.clientX-box.left)*1000/box.width,(e.clientY-box.top)*1000/box.height]
  }
  ctx.lineWidth = 11
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    ctx.strokeStyle = selected
    const path = new Path2D()
    stroke = {color:selected,path}
    lines.push(stroke)
    undo.disabled = false
    const [x,y] = point(e)
    path.moveTo(x,y)
    path.lineTo(x+.01,y)
    ctx.stroke(path)
  }
  canvas.onpointermove = e => {
    if (!stroke || !canvas.hasPointerCapture(e.pointerId)) return
    stroke.path.lineTo(...point(e))
    ctx.stroke(stroke.path)
  }
  canvas.onlostpointercapture = () => { stroke = null }
  const clear = button('Clear', () => {
    if (lines.length) confirmAction('Clear drawing?','This removes all strokes.','Clear',() => {
      ctx.clearRect(0,0,1000,1000)
      lines.length = 0
      undo.disabled = true
    })
  },'secondary')
  show(h('div','between palette',palette),canvas,h('div','row',undo,clear),
    button('Next prompt',next),h('div','peek',hold(word,()=>{},'Hold for prompt')))
}
