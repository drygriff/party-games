import {h,button,icon,show,onLeave,hold,players,categories as filters,deck,shuffle,nextColor,confirmAction} from './ui.js'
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
  privatePrompts('charades','Act out the prompt without talking. Pass the phone after your turn.','actor')
}
export function lips() {
  privatePrompts('lips','Mouth the phrase without making a sound. The first person to read your lips goes next.','reader')
}
export function drawing() {
  privatePrompts('drawing','Draw the prompt without letters or numbers. Use paper or the sketchpad here, then pass to the next artist.','artist')
}

// Keep one start button so the selected roster is never silently ignored.
function playMode(group, title, quickLabel, trackedLabel, start, note) {
  const details = h('details','',h('summary','',title),
    note && h('p','muted',note),group.el)
  details.open = group.members(group.names()[0]).length > 0
  const submit = button('',() => start(details.open))
  function update() {
    submit.textContent = details.open ? trackedLabel : quickLabel
  }
  details.ontoggle = update
  update()
  return [details, submit]
}

function standings(names, totals) {
  const order = names.map((_,i) => i).sort((a,b) => totals[b] - totals[a])
  return h('div','card stack',h('h3','','Scores'),order.map(i =>
    h('div','between',h('span','',names[i]),h('strong','',totals[i]))))
}

function privatePrompts(id, rules, role) {
  const themes = filters(words[id])
  const mode = options(['Hold to reveal','Face up'])
  const time = options(['Off','30s','60s','90s'])
  const group = id === 'charades' ? players() : null
  let tick
  onLeave(() => clearInterval(tick))
  function setup() {
    show(h('p','',rules),themes.el, h('div','stack',h('strong','','Prompt'),mode.el),
      id !== 'drawing' && h('div','stack',h('strong','','Timed rounds'),time.el),
      group ? playMode(group,'Play with players or teams','Start game','Start turns',start,
        'Take turns in order. Each correct guess earns the actor or their team one point.')
        : button('Start game',() => start(false)))
  }
  function start(track) {
    const next = deck(themes.pool())
    const seconds = time.index() * 30
    const names = track ? group.names() : []
    const totals = names.map(() => 0)
    let turn = 0
    let round = 1
    let points, end, word
    const screen = h('div','stack')
    const score = h('span')
    const clock = h('span')
    const status = h('div','between',score,clock)
    function optionsButton() {
      return button('Options',() => {
        if (track && totals.some(Boolean)) confirmAction('End game?', 'This clears the current scores.', 'End game', setup)
        else setup()
      },'plain options')
    }
    function display() {
      word = next()
      score.textContent = 'Guessed · ' + points
      const card = mode.index() ? h('h2','card tint prompt center face-up',word) : hold(word)
      card.classList.add('enter')
      if (mode.index()) card.style.setProperty('--accent',nextColor())
      screen.replaceChildren(card)
    }
    function finish() {
      clearInterval(tick)
      if (!track) {
        show(h('div','card stack center tint',h('h2','','Time’s up'),h('p','prompt',points+' guessed'),
          h('p','','Last prompt · '+word)),button('Next player',ready),optionsButton())
        return
      }
      totals[turn] += points
      const name = names[turn]
      turn++
      const complete = turn === names.length
      if (!seconds && !complete) return ready()
      show(h('div','card stack center tint',
          h('p','eyebrow',complete ? 'Round '+round+' complete' : 'Time’s up'),
          h('h2','',name+' · +'+points),
          seconds > 0 && h('p','','Last prompt · '+word)),
        !complete && button('Next turn',ready),
        complete && button('Next round',() => {round++; turn = 0; ready()}),
        standings(names,totals),optionsButton())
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
      show(track && h('h3','center',names[turn]),seconds > 0 && status, screen,
        id === 'drawing' && button([icon('pencil'),'Open sketchpad'],() => sketch(word,ready),'secondary'),
        seconds || track ? h('div','row',button('Skip',display,'secondary'),button('Got it',() => {
          points++
          if (seconds) display()
          else finish()
        })) : button('Next prompt',display),
        track && !seconds && button('End turn without a point',finish,'secondary'),
        !seconds && !track && optionsButton())
    }
    function ready() {
      if (!seconds && !track) return begin()
      const name = names[turn]
      const members = track ? group.members(name) : []
      const actor = members.length ? members[(round - 1) % members.length] : name
      show(h('div','card tint stack center',
        track && h('p','eyebrow','Round '+round+' · Turn '+(turn+1)+' of '+names.length),
        h('h2','prompt','Pass to '+(track ? actor : 'the '+role)),
        members.length > 0 && h('p','',name+' · '+members.join(', ')),
        seconds > 0 && h('p','','Get as many correct guesses as you can in '+seconds+' seconds.')),
        button(seconds ? 'Start timer' : 'Start turn',begin),
        track && h('details','',h('summary','','Scores'),standings(names,totals)),
        track && optionsButton())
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
    const totals = names.map(() => 0)
    const pick = deck(names.map((_,i) => i))
    function round() {
      const positions = shuffle(draw())
      // Draw both sides from the same shuffled cycle. At a cycle boundary
      // the deck avoids consecutive repeats, so nobody debates themselves.
      const sides = assign ? shuffle([pick(),pick()]) : []
      const cards = positions.map((position,i) => {
        const name = assign ? names[sides[i]] : i ? 'Side B' : 'Side A'
        const members = assign ? group.members(name) : []
        return h('div','card stack center choice'+(i===0?' tint':''),
          h('p','eyebrow',name),
          members.length > 0 && h('p','muted',members.join(', ')),
          h('h2','prompt',position))
      })
      const tally = h('div')
      let winner
      const choices = sides.map(index => button(names[index], () => {
        if (winner !== undefined) totals[winner]--
        winner = winner === index ? undefined : index
        if (winner !== undefined) totals[winner]++
        update()
      },'chip'))
      function update() {
        choices.forEach((choice,i) => { choice.ariaPressed = String(winner === sides[i]) })
        tally.replaceChildren(standings(names,totals))
      }
      if (assign) update()
      show(cards,button('Next debate',round),
        assign && h('details','',h('summary','','Award a point'),
          h('p','muted','Pick the winner. Tap again to undo.'),
          h('div','chips',choices),tally))
    }
    round()
  }
  show(h('p','','Each side has a minute to defend its position. Let everyone else vote on the better argument.'),
    themes.el,playMode(group,'Assign players or teams','Get a debate','Assign sides',start))
}
