import {players} from './players.js'
import { h, button, categories, stepper, hold, shuffle, deck, show, swap } from './ui.js'
import { impostor as words } from './words.js'

// These are personal calls so that defending the opposite answer is a challenge.
const questions = {
  'Manners': [
    'Is it rude to turn up ten minutes early to a dinner party?',
    'Should the person in the middle seat get both armrests?',
    'Is it okay to recline your seat on a two-hour flight?',
    'Would you wake a stranger on a train if they were snoring?',
    'Is it rude to ask a guest to sit out a game so the teams are even?',
    'Is it okay to bring a book to a wedding?',
    'Is it okay to tell a host you’re bringing someone they haven’t met?',
    'Is it okay to send a voice note longer than three minutes?',
    'Would you tell a stranger they had food in their teeth?',
    'Is it okay to ask someone what they paid for their house?',
    'Is it rude to call someone without texting first?',
    'Is it okay to use a supermarket’s express lane with one extra item?',
    'Can you leave a big party without saying goodbye to the host?',
    'Is it okay to eat a hot meal on a packed bus?',
    'Would you ask someone to move if they took your usual seat in class?',
    'Is it okay to reserve a café table before ordering?',
    'Is it rude to wear headphones in the back of a taxi?',
    'Would you point out a tiny mistake in a restaurant bill in your favor?',
    'Is it rude to leave a wedding before the cake is cut?',
    'Would you let someone with just one item cut ahead of you in line?',
  ],
  'Friends': [
    'Would you lend a friend your car for a month?',
    'Should friends always tell each other when a haircut looks bad?',
    'Would you share your live location with your closest friends?',
    'Is it okay to plan a trip without inviting everyone in the group chat?',
    'Would you travel five hours to attend a school reunion?',
    'Should the birthday person get a free meal from the group?',
    'Would you go on a blind date arranged by your best friend?',
    'Is it okay to give away a handmade present you never use?',
    'Should a friend split the winnings if you gave them a lucky lottery ticket?',
    'Would you hire your best friend to work for you?',
    'Would you tell a friend you dislike their partner if they asked?',
    'Is it okay to date a close friend’s ex with their blessing?',
    'Would you let a friend choose your next tattoo if it had to be tiny?',
    'Is it okay to ask for a gift back after a breakup?',
    'Would you trust your friends to pack your suitcase for a weekend?',
    'Should a friend pay to replace a borrowed book they lost?',
    'Would you spoil a surprise party if you knew the guest hated surprises?',
    'Is it acceptable to cancel plans because you want a night alone?',
    'Would you share a hotel room with a friend who snores?',
    'Is it okay to post a group selfie before everyone has seen it?',
  ],
  'Food': [
    'Would you order dessert before your main course?',
    'Should cafés charge extra for plant-based milk?',
    'Would you eat breakfast for dinner three nights a week?',
    'Would you eat at a restaurant where the chef chooses everything for you?',
    'Can a meal feel complete without something crunchy?',
    'Would you put ice in a glass of milk?',
    'Is it worth waiting an hour for a great sandwich?',
    'Would you eat a burger with a glazed doughnut for a bun?',
    'Does ketchup belong on scrambled eggs?',
    'Would you try a pasta sauce made with chocolate?',
    'Is it okay to cut spaghetti with scissors?',
    'Would you give up cheese for a year for $500?',
    'Would you try an ice cream flavored like your favorite soup?',
    'Would you drink coffee with a pinch of salt?',
    'Should a restaurant let you send back a dish just because you dislike it?',
    'Would you eat an entire lemon to win a free dinner?',
    'Is it okay to dip fries in a milkshake?',
    'Would you order the exact same meal every week for a year?',
    'Can a salad be the highlight of a barbecue?',
    'Would you order a dish marked “our spiciest ever”?',
  ],
  'Adventures': [
    'Would you travel alone to a country where you know none of the language?',
    'Would you take a free holiday if the destination stayed secret until you landed?',
    'Would you go skydiving with an instructor?',
    'Would you take a one-way trip to live on Mars?',
    'Would you move abroad for a year to learn a language?',
    'Would you spend a night in an abandoned castle by yourself?',
    'Would you join a group holiday with twenty strangers?',
    'Would you go to a music festival without checking the lineup?',
    'Would you swim in the open ocean at night?',
    'Would you let a coin flip decide where you travel next?',
    'Would you trade a week at the beach for a week on a working farm?',
    'Would you go on a three-day silent retreat?',
    'Would you go on a road trip without booking anywhere to sleep?',
    'Would you sign up for a televised talent show?',
    'Would you take a free trip if you couldn’t take a single photo?',
    'Would you let a stranger plan a full day for you in your own town?',
    'Would you wait outside overnight to see your favorite band?',
    'Would you ride in a submarine to see a shipwreck?',
    'Would you spend a month exploring the world with just a backpack?',
    'Would you be the first passenger on a new roller coaster?',
  ],
  'Daily life': [
    'Would you switch to a four-day workweek with ten-hour days?',
    'Should schools give students one day off each year to use as they please?',
    'Would you buy a house next door to your parents?',
    'Should a phone battery have to last a week by law?',
    'Is it worth paying for a parking space directly outside your home?',
    'Would you move to a small town for half the rent?',
    'Would you agree to a pay cut for an extra month of holiday?',
    'Would you wear a uniform to work if your employer provided it?',
    'Should shops stay closed one day a week?',
    'Would you pay more rent to avoid having any roommates?',
    'Would you trust a robot to cut your hair?',
    'Should people get their birthdays off work?',
    'Would you give up social media for a free holiday every year?',
    'Would you share a garden with all your neighbors?',
    'Is it worth waking up an hour early to exercise?',
    'Would you let a computer pick all your meals for the week?',
    'Would you trade your smartphone for a free taxi ride every day?',
    'Should adults be able to take a nap at work?',
    'Would you live above a bakery that starts work at four in the morning?',
    'Would you pay to have someone read your inbox and reply for you?',
  ],
  'What if…': [
    'Would you read a book that tells the story of the rest of your life?',
    'Would you want to know everything your pet thinks of you?',
    'Would you trade your sense of taste for the ability to fly?',
    'Would you live forever if you had to start a new life every fifty years?',
    'Would you open a door to a parallel universe if it might stay open?',
    'Would you let everyone hear your thoughts for one hour for $10,000?',
    'Would you swap bodies with your best friend for a day?',
    'Would you give up music for the power to teleport?',
    'Would you erase your favorite film from memory to watch it for the first time again?',
    'Would you turn invisible for a week if your clothes stayed visible?',
    'Would you visit the year 3000 if you could only stay for ten minutes?',
    'Would you want a warning every time somebody lies to you?',
    'Would you revisit a day in your past if you couldn’t change anything?',
    'Would you accept a magical wish if a stranger got the exact opposite?',
    'Would you switch off your need for sleep if you could never dream again?',
    'Would you choose a superpower at random if you couldn’t give it back?',
    'Would you let a clone of yourself handle all your social plans for a month?',
    'Would you let your future self choose your next job?',
    'Would you double your lifespan if you had to spend half of it underwater?',
    'Would you own a tiny dragon if it occasionally set your furniture on fire?',
  ],
}

function playerHeader(label, names, i) {
  return h('div', 'stack center',
    h('p', 'eyebrow', `${i + 1} of ${names.length} · ${label}`),
    h('h2', 'prompt', names[i]))
}

function privateCard(names, i, label, secret, next) {
  const advance = button(i === names.length - 1 ? 'Start discussion' : 'Next player', next)
  advance.disabled = true
  show(
    playerHeader(label, names, i),
    h('p', 'muted center', 'Keep the screen to yourself. Release to hide.'),
    hold(secret, () => { advance.disabled = false }),
    advance,
  )
}

function secretCard(label, headline, tip) {
  return h('div', 'stack center',
    h('p', 'eyebrow', label),
    h('p', 'prompt', headline),
    h('p', '', tip))
}

export function impostor() {
  const control = h('div', 'stack')
  let count
  function updateLimit(size) {
    const max = Math.max(1, Math.floor((size - 1) / 2))
    count = stepper('Impostors', Math.min(count?.value() ?? 1, max), 1, max)
    swap(control, count.el, max === 1 && h('p', 'muted', 'Use 5 or more players for multiple impostors.'))
  }
  const group = players({ allowTeams: false, min: 3, count: 5, onChange: updateLimit })
  updateLimit(group.names().length)
  const themes = categories(words)

  show(
    h('p', '', 'Pass the phone to see your secret word. Impostors get no word and must bluff. Give clues, then vote to catch them.'),
    group.el,
    control,
    themes.el,
    button('Start game', () => {
      const names = group.names()
      const number = count.value()
      const draw = deck(themes.pool())
      const next = () => impostorRound(names, number, draw(), next)
      next()
    }),
  )
}

function impostorRound(names, number, word, replay) {
  const impostors = shuffle(names.map((_, i) => i)).slice(0, number)
  const roles = number === 1 ? 'the impostor' : `the ${number} impostors`

  function pass(i) {
    const secret = impostors.includes(i)
      ? secretCard('Your role', 'Impostor', 'Listen for clues and bluff your way through.')
      : secretCard('Secret word', word, 'Give a clue without giving it away.')
    privateCard(names, i, 'Pass to', secret,
      () => i + 1 < names.length ? pass(i + 1) : discuss())
  }

  function discuss() {
    show(
      h('div', 'card stack center tint',
        h('p', 'eyebrow', 'First clue'),
        h('h2', 'prompt', shuffle(names)[0]),
        h('p', '', 'Go clockwise. Give one clue each without saying the word.')),
      h('p', 'center', `Who’s bluffing? Discuss and vote for ${roles} before revealing.`),
      button(`Reveal ${roles}`, reveal),
    )
  }

  function reveal() {
    show(
      h('div', 'card stack center tint',
        h('p', 'eyebrow', roles),
        impostors.map(i => h('h2', 'prompt', names[i]))),
      h('div', 'card stack center',
        h('p', 'eyebrow', 'Secret word'),
        h('p', 'prompt', word)),
      button('Play again', replay),
    )
  }
  pass(0)
}

function answer(yes) {
  return yes ? 'Yes' : 'No'
}

export function lobbyist() {
  const group = players({ allowTeams: false, min: 3, count: 5 })
  const themes = categories(questions)
  show(
    h('p', '', 'Everyone answers the same question in secret. One lobbyist must defend the opposite answer. Hear everyone out and vote for the liar.'),
    group.el,
    themes.el,
    button('Start game', () => {
      const names = group.names()
      const draw = deck(themes.pool())
      const next = () => lobbyistRound(names, draw(), next)
      next()
    }),
  )
}

function lobbyistRound(names, question, replay) {
  const lobbyist = Math.floor(Math.random() * names.length)
  const positions = []

  function pass(i) {
    show(
      playerHeader('Pass to', names, i),
      h('p', 'center', 'Make sure only you can see the screen.'),
      button('I’m ready', () => show(
        h('div', 'card stack center',
          h('p', 'eyebrow', names[i]),
          h('h2', '', question)),
        h('p', 'center', 'Answer honestly. Your role comes next.'),
        h('div', 'stack lobby-vote',
          button('Yes', () => respond(i, true)),
          button('No', () => respond(i, false))),
      )),
    )
  }

  function respond(i, yes) {
    const flipped = i === lobbyist
    positions[i] = flipped ? !yes : yes
    const secret = secretCard(
      flipped ? 'You’re the lobbyist' : 'You’re honest',
      `Defend “${answer(positions[i])}”`,
      flipped ? 'Argue the opposite of your real answer.' : 'Explain why you chose this answer.',
    )
    privateCard(names, i, 'Your assignment', secret,
      () => i + 1 < names.length ? pass(i + 1) : discuss())
  }

  function discuss() {
    show(
      h('div', 'card stack',
        h('p', 'eyebrow', 'Public positions'),
        h('h2', '', question),
        names.map((name, i) => h('div', 'lobby-position',
          h('strong', '', name),
          h('span', positions[i] ? 'lobby-yes' : 'lobby-no', answer(positions[i]))))),
      h('p', 'center', 'Take turns defending your listed answer. Only one person is lying. Ask questions, then vote.'),
      button('Reveal the lobbyist', reveal),
    )
  }

  function reveal() {
    show(
      h('div', 'card stack center tint',
        h('p', 'eyebrow', 'The lobbyist'),
        h('h2', 'prompt', names[lobbyist]),
        h('p', '', `Answered “${answer(!positions[lobbyist])}” but defended “${answer(positions[lobbyist])}”.`)),
      h('p', 'center', question),
      button('Play again', replay),
    )
  }
  pass(0)
}
