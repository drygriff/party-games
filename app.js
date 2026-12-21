import {h, button, icon, iconButton, slide, show, leave, confirmAction} from './ui.js'
import {impostor, lobbyist} from './hidden.js'
import {rank} from './rank.js'
import {reverse} from './reverse.js'
import {bracket} from './tools.js'
import {teams,openPlayers} from './players.js'
import {scores} from './scores.js'
import {charades, drawing, lips, categories, rather, debate} from './prompts.js'

const games = {
  impostor: ['Impostor', '#cbbaff', impostor, 3],
  charades: ['Charades', '#ffdb70', charades, 2],
  rather: ['Would you rather', '#ffaec6', rather, 2],
  drawing: ['Guess the drawing', '#95e4c6', drawing, 2],
  lobbyist: ['Lobbyist', '#9ed8ff', lobbyist, 3],
  categories: ['Categories', '#ffb387', categories, 2],
  lips: ['Lip reading', '#9ed8ff', lips, 2],
  rank: ['Blind rankings', '#cbbaff', rank, 2],
  debate: ['Random debate', '#ffdb70', debate, 2],
  reverse: ['Reverse speech', '#ffaec6', reverse, 2],
}

const tools = {
  scores: ['Point counter', '#95e4c6', scores],
  teams: ['Team generator', '#ffb387', teams],
  bracket: ['Tournament', '#cbbaff', bracket],
}

const header = document.querySelector('header')
const view = document.querySelector('#view')
const homeTitle = document.title

// Logo previews only affect the current URL. Keep the default links in the HTML for Safari.
const preview = new URLSearchParams(location.search).get("logo")
if (["play", "grin", "cards", "bolt"].includes(preview)) {
  document.querySelector("link[rel=icon]").href = `assets/logos/${preview}.svg`
  document.querySelector("link[rel=apple-touch-icon]").href = `assets/logos/${preview}-180.png`
}

function picture(id) {
  const art = document.createElementNS('http://www.w3.org/2000/svg','svg')
  art.classList.add('art')
  art.setAttribute('aria-hidden','true')
  const use = document.createElementNS(art.namespaceURI,'use')
  use.setAttribute('href', 'assets/games.svg#' + id)
  art.append(use)
  return art
}

function tiles(entries, type) {
  return h('div',type+'-grid',Object.entries(entries).map(([id,[name,color,,min]]) => {
    const link = h('a',type+'-tile',picture(id),h('span','tile-name',name))
    link.href = '#'+id
    link.style.setProperty('--accent',color)
    if (min) {
      const count = h('span','count',icon('users',16),min+'+')
      count.setAttribute('aria-label','At least '+min+' players')
      link.append(count)
    } else link.append(icon('chevron-right'))
    return link
  }))
}

function home() {
  document.title = homeTitle
  const logo = h('img','logo')
  logo.src = document.querySelector('link[rel=icon]').href
  logo.alt = ''
  const groups = button([icon('users',20),'Players'],openPlayers,'secondary compact')
  const jump = button([icon('wrench',19),'Tools'],() => {
    document.querySelector('#tools').scrollIntoView({block:'center'})
    document.querySelector('.tool-tile').focus({preventScroll:true})
  },'plain compact tools-jump')
  header.replaceChildren(h('div','wrap between',
    h('div','brand',logo,homeTitle),h('div','nav-links',jump,groups)))
  const surprise = button([icon('shuffle',19),'Random game'],() => {
    const ids = Object.keys(games)
    location.hash = ids[Math.floor(Math.random()*ids.length)]
  },'primary compact')
  const heading = h('h2','section-title','Tools')
  heading.id = 'tools'
  show(h('div','between',h('h1','section-title','Games',picture('rays')),surprise),
    tiles(games,'game'), heading, tiles(tools,'tool'))
}

function route() {
  leave()
  const id = location.hash.slice(1)
  const entries = {...games,...tools}
  const entry = Object.hasOwn(entries,id) && entries[id]
  document.body.style.setProperty('--accent',entry?.[1] || '#cbbaff')
  view.className = entry ? 'play' : 'wrap home'
  if (!entry) {
    home()
    slide(header.firstElementChild,true)
    return
  }
  const [title,,start] = entry
  const back = iconButton('arrow-left','All games',() => { location.hash = '' })
  const reset = iconButton('rotate-ccw','Restart setup',() => {
    confirmAction('Back to setup?', 'Leave this round and return to the options for ' + title + '?', 'Restart', route)
  })
  header.replaceChildren(h('div','game-header between',back,h('h1','',picture(id),title),reset))
  slide(header.firstElementChild)
  document.title = title + ' · ' + homeTitle
  start()
}

window.addEventListener('hashchange',route)
route()
