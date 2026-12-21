import {h,button,icon,show,onLeave,hold,players,categories as filters,deck,shuffle} from './ui.js'
import * as words from './words.js'
import * as topics from './topics.js'
import {sketch} from './sketch.js'

function options(labels) {
  let index = 0
  const entries = labels.map((label,i) => button(label, () => choose(i),'chip'))
  function choose(i) {
    index = i
    entries.forEach((entry,j) => { entry.ariaPressed = String(i === j) })
  }
  choose(0)
  return {el:h('div','chips',entries),index:()=>index}
}

export function charades() {
  privatePrompts('charades','Act out the prompt without talking. Pass the phone when someone guesses it.','actor')
}
export function lips() {
  privatePrompts('lips','Mouth the phrase without making a sound. The first person to read your lips goes next.','reader')
}
export function drawing() {
  privatePrompts('drawing','Draw the prompt without letters or numbers. Use paper or the sketchpad here, then pass to the next artist.','artist')
}

function privatePrompts(id, rules, role) {
  const themes = filters(words[id])
  const mode = options(['Hold to reveal','Face up'])
  const time = options(['Off','30s','60s','90s'])
  let tick
  onLeave(() => clearInterval(tick))
  function setup() {
    show(h('p','',rules),themes.el, h('div','stack',h('strong','','Prompt'),mode.el),
      id !== 'drawing' && h('div','stack',h('strong','','Timed rounds'),time.el),
      button('Start game',start))
  }
  function start() {
    const next = deck(themes.pool())
    const seconds = time.index() * 30
    let points, end, word
    const screen = h('div','stack')
    const score = h('span')
    const clock = h('span')
    const status = h('div','between',score,clock)
    function display() {
      word = next()
      score.textContent = 'Guessed · ' + points
      screen.replaceChildren(mode.index() ? h('h2','card tint prompt center face-up',word) : hold(word))
    }
    function finish() {
      clearInterval(tick)
      show(h('div','card stack center tint',h('h2','','Time’s up'),h('p','prompt',points+' guessed'),
        h('p','','Last prompt · '+word)),button('Next player',ready),button('Options',setup,'secondary'))
    }
    function begin() {
      points = 0
      if (seconds) {
        end = Date.now() + seconds * 1000
        clock.textContent = seconds + 's'
        tick = setInterval(() => {
          const remaining = Math.ceil((end - Date.now())/1000)
          if (remaining <= 0) finish()
          else clock.textContent = remaining + 's'
        },150)
      }
      display()
      show(seconds && status, screen,
        id === 'drawing' && button([icon('pencil'),'Open sketchpad'],() => sketch(word,ready),'secondary'),
        seconds ? h('div','row',button('Skip',display,'secondary'),button('Got it',() => { points++; display() }))
          : button('Next prompt',display),
        !seconds && button('Options',setup,'plain'))
    }
    function ready() {
      if (!seconds) return begin()
      show(h('div','card tint stack center',h('h2','','Pass to the '+role),
        h('p','','Get as many correct guesses as you can in '+seconds+' seconds.')),
        button('Start timer',begin))
    }
    ready()
  }
  setup()
}

export function categories() {
  const themes = filters(topics.categories)
  const group = players()
  function start(track) {
    const draw = deck(themes.pool())
    const names = group.names()
    let eliminated = []
    function round() {
      const topic = draw()
      function board() {
        const out = new Set(eliminated)
        const winner = names.length - out.size === 1
        const undo = button([icon('undo-2',18),'Undo'],() => {eliminated.pop(); board()},'plain')
        undo.disabled = !out.size
        const roster = names.map(name => {
          const b = button(name,() => {eliminated.push(name); board()},'chip')
          b.disabled = out.has(name)
          if (b.disabled) b.style.textDecoration = 'line-through'
          return b
        })
        show(h('div','card tint stack center', h('span','eyebrow',winner?'Winner':'Name…'),
          h('h2','prompt',winner?names.find(name => !out.has(name)):topic)),
          track && !winner && h('div','stack',h('p','','Tap a player to knock them out.'),h('div','chips',roster)),
          track && undo,
          button(winner?'Play again':'Next category',() => {
            if (winner) eliminated = []
            round()
          }),
          track && out.size > 0 && !winner && button('Bring everyone back',() => {eliminated=[];board()},'secondary'))
      }
      board()
    }
    round()
  }
  const extra = h('details','',h('summary','','Track eliminations'),group.el,button('Start with players',()=>start(true)))
  show(h('p','','Go around naming things that fit. Repeat an answer or get stuck and you’re out. Last person left wins.'),
    themes.el,button('Get a category',()=>start(false)),extra)
}

export function rather() {
  const themes = filters(topics.rather)
  const group = players()
  function start(vote) {
    const draw = deck(themes.pool())
    const names = group.names()
    function round() {
      const pair = draw()
      const tally = [0,0]
      function choices(i) {
        const voting = vote && i < names.length
        const cards = pair.map((option,j) => {
          const label = h('span','prompt',option)
          const style = 'card stack center choice' + (j===0?' tint':'')
          if (!voting) return h('div',style,label,vote && h('strong','', tally[j]+' of '+names.length))
          return button(label,() => {
            tally[j]++
            if (i+1 === names.length) choices(i+1)
            else pass(i+1)
          },style)
        })
        show(h('h2','center',voting?names[i]+' · Pick one':vote?'Results':'Would you rather…'),
          cards[0],h('span','eyebrow center','or'),cards[1],!voting && button('Next question',round))
      }
      function pass(i) {
        show(h('h2','card tint prompt center','Pass to '+names[i]),button('I’m ready',()=>choices(i)))
      }
      if (vote) pass(0)
      else choices(0)
    }
    round()
  }
  show(h('p','','Pick one of two options and explain why. Pass the phone for the next question.'),
    themes.el,button('Get a question',()=>start(false)),
    h('details','',h('summary','','Vote in secret'),group.el,button('Start vote',()=>start(true))))
}

export function debate() {
  const themes = filters(topics.debate)
  const group = players()
  function start(assign) {
    const draw = deck(themes.pool())
    const names = group.names()
    function round() {
      const positions = shuffle(draw())
      const sides = shuffle(names)
      show(positions.map((position,i) => h('div','card stack center choice'+(i===0?' tint':''),
        h('p','eyebrow',assign?sides[i]:i?'Side B':'Side A'),h('h2','prompt',position))),
        button('Next debate',round))
    }
    round()
  }
  show(h('p','','Each side has a minute to defend its position. Let everyone else vote on the better argument.'),
    themes.el,button('Get a debate',()=>start(false)),
    h('details','',h('summary','','Pick two debaters at random'),group.el,button('Assign sides',()=>start(true))))
}
