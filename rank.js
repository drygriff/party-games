import { h, icon, button, show, segments, swap, categories, stepper, deck, shuffle } from "./ui.js"

// A round stays on a single theme so every item can be compared fairly.
const packs = {
  Food: {
    'Road trip snacks': [
      'Pretzel sticks', 'Sour gummies', 'Trail mix', 'Beef jerky', 'Chocolate chip cookies',
      'String cheese', 'Salt and vinegar chips', 'Cold grapes', 'Popcorn', 'A gas station hot dog',
      'Carrot sticks', 'A bag of dry cereal',
    ],
    'Pizza toppings': [
      'Pepperoni', 'Grilled pineapple', 'Black olives', 'Fresh basil', 'Extra cheese', 'Hot honey',
      'Fried egg', 'Mushrooms', 'Anchovies', 'Roasted garlic', 'Jalapeños', 'Red onion',
    ],
    'Breakfast in bed': [
      'Lemon ricotta pancakes', 'A bowl of oatmeal', 'Cold pizza', 'A breakfast burrito', 'Avocado toast',
      'A chocolate croissant', 'Buttered toast', 'Waffles and berries', 'A full English breakfast',
      'An everything bagel', 'A mango smoothie', 'Fresh cinnamon rolls',
    ],
    'Ice cream flavors': [
      'Mint chip', 'Salted caramel', 'Pistachio', 'Cookies and cream', 'Vanilla bean', 'Strawberry',
      'Rocky road', 'Matcha', 'Cookie dough', 'Chocolate fudge', 'Coffee', 'Banana',
    ],
  },
  'Daily life': {
    'Little victories': [
      'Catching every green light', 'A stranger compliments your outfit', 'A seat on a packed train',
      'Finding cash in an old coat', 'A meeting gets canceled', 'The last slice is yours',
      'No line at the checkout', 'Waking up before your alarm, rested', 'A perfect parallel park',
      'Your favorite song comes on', 'A package arrives early', 'Getting the lid off on your first try',
    ],
    'Ways to spend a rainy day': [
      'Browse a bookshop', 'Bake bread', 'Play board games', 'Watch a whole season of TV',
      'Take a long nap', 'Build a blanket fort', 'Visit a museum', 'Walk in the rain',
      'Tackle a jigsaw puzzle', 'Make soup', 'Go bowling', 'Learn a dance routine',
    ],
    'Chores you’d happily do': [
      'Folding laundry', 'Washing the car', 'Weeding', 'Organizing a bookshelf', 'Loading the dishwasher',
      'Vacuuming', 'Cleaning the windows', 'Making the bed', 'Ironing', 'Walking the dog',
      'Mowing the lawn', 'Sorting the recycling',
    ],
    'Things to wake up to': [
      'Birdsong', 'The smell of coffee', 'A cat on your chest', 'Sunlight on your face', 'Rain on the roof',
      'A video call from a friend', 'A rooster', 'A neighbor practicing piano', 'Breakfast in bed',
      'Ocean waves', 'A dog licking your nose', 'A distant thunderstorm',
    ],
  },
  'Going out': {
    'Plans for Saturday night': [
      'Karaoke', 'A midnight movie', 'An escape room', 'A food truck crawl', 'A comedy show',
      'A pottery class', 'A roller disco', 'Mini golf', 'Live jazz', 'A haunted house tour',
      'A night swim', 'Trivia night',
    ],
    'Places to spend a free weekend': [
      'A forest cabin', 'A beach bungalow', 'A mountain lodge', 'A houseboat', 'A castle with a moat',
      'A city penthouse', 'A lakeside campsite', 'A working farm', 'A desert observatory',
      'A theme park hotel', 'A sleeper train', 'A treehouse',
    ],
    'Festival attractions': [
      'A giant Ferris wheel', 'Live music', 'A pie eating contest', 'A petting zoo', 'A silent disco',
      'A drone light show', 'An outdoor cinema', 'A flea market', 'A street food alley',
      'A juggling act', 'A foam party', 'A giant inflatable slide',
    ],
  },
  Friends: {
    'Green flags in a friend': [
      'Takes great candid photos', 'Remembers tiny details', 'Gives honest advice', 'Always brings snacks',
      'Keeps a secret', 'Includes the quiet person', 'Makes you laugh on a bad day', 'Can sit in silence',
      'Organizes the group trip', 'Shows up on time', 'Sends perfect memes', 'Helps you move',
    ],
    'Themes for the next party': [
      'Pajamas', 'Dress as each other', 'Black tie', 'Under the sea', 'Thrift store outfits',
      'Space disco', 'A murder mystery', 'The year you were born', 'A medieval feast',
      'Dress as a pun', 'One color per person', 'Your childhood dream job',
    ],
    'Best excuses for being late': [
      '“I rescued a duck.”', '“My cat was asleep on me.”', '“I got locked in a museum.”',
      '“I was picking up cake.”', '“I thought it was tomorrow.”', '“I followed the wrong parade.”',
      '“I had to finish a dream.”', '“I was on time at the wrong place.”', '“My shoes were still wet.”',
      '“I was waiting for my hair to cooperate.”', '“The elevator skipped my floor.”', '“I forgot.”',
    ],
  },
  'Wish list': {
    'Tiny superpowers': [
      'Always guess the Wi-Fi password', 'Know when the bus will arrive', 'Untangle anything instantly',
      'Find the cold side of any pillow', 'Perfect avocado timing', 'Recall every name',
      'Summon one clean spoon', 'Mute a single sound', 'Never drop your phone', 'Instantly dry socks',
      'Pick the fastest line', 'Talk to pigeons',
    ],
    'Rooms for your dream house': [
      'A cinema', 'A climbing gym', 'An indoor garden', 'A recording studio', 'A library with a rolling ladder',
      'A bowling alley', 'A sauna', 'An arcade', 'A bakery', 'A secret passage to a hidden lounge',
      'An indoor pool', 'A rooftop observatory',
    ],
    'Free for life': [
      'Concert tickets', 'Groceries', 'Massages', 'Coffee', 'Taxi rides', 'Books', 'Sneakers',
      'Flights', 'Takeout', 'Haircuts', 'Fresh flowers', 'Hotel stays',
    ],
    'Skills to master overnight': [
      'Playing the piano', 'Speaking five languages', 'Parallel parking', 'Stand-up comedy',
      'Salsa dancing', 'Cooking without a recipe', 'Surfing', 'Oil painting', 'Card tricks',
      'Singing in tune', 'Woodworking', 'Remembering every birthday',
    ],
  },
  Chaos: {
    'Survival gear for a deserted island': [
      'A frying pan', 'A mirror', 'A hammock', 'A fishing net', 'A box of matches', 'A solar radio',
      'A raincoat', 'A machete', 'A bag of potatoes', 'A roll of duct tape', 'A water filter', 'A volleyball',
    ],
    'Teammates for a zombie outbreak': [
      'A nervous surgeon', 'A fearless toddler', 'A silent mime', 'A marathon runner',
      'A retired stunt driver', 'A very loud parrot', 'A locksmith', 'A camping expert',
      'A celebrity chef', 'A chess grandmaster', 'A lifeguard', 'A friendly zombie',
    ],
    'Sports to add to the Olympics': [
      'Speed gift wrapping', 'Synchronized napping', 'Shopping cart slalom', 'Extreme ironing',
      'Competitive dog walking', 'Balloon keep-up', 'Chair spinning', 'Speed texting',
      'Long-distance skipping', 'Team hide-and-seek', 'Pillow fighting', 'Sock sliding',
    ],
  },
}

export function rank() {
  const count = stepper('Items to rank', 5, 3, 10)
  const choices = categories(Object.fromEntries(
    Object.entries(packs).map(([name, lists]) => [name, Object.keys(lists)]),
  ))
  const title = h('input')
  title.placeholder = 'Best picnic foods'
  title.maxLength = 70
  const entry = h('textarea')
  entry.rows = 6
  entry.placeholder = 'Watermelon\nPotato salad\nSandwiches\nLemonade\nCookies'
  entry.autocomplete = 'off'
  const note = h('p', 'muted')
  note.setAttribute('aria-live', 'polite')
  const hide = button('Hide list & pass', () => {
    const options = items()
    handOff(title.value.trim() || 'Your list', options)
  })

  function items() {
    return entry.value.split('\n').map(line => line.trim()).filter(Boolean)
  }

  function validate() {
    const options = items()
    const size = options.length
    const unique = new Set(options.map(option => option.toLowerCase()))
    let error
    if (size < 2 || size > 20) error = 'Enter 2 to 20 items, one per line.'
    else if (unique.size !== size) error = 'Remove repeated items to continue.'
    else if (options.some(option => option.length > 100)) error = 'Keep each item to 100 characters or less.'
    hide.disabled = Boolean(error)
    note.textContent = error || `All ${size} items will be shuffled.`
  }

  entry.oninput = validate
  validate()

  function setup(custom) {
    const content = h('div', 'stack')
    const mode = segments({packs:'Ready-made', custom:'Write a list'}, custom ? 'custom' : 'packs', select)
    const editor = h('div', 'card stack',
      h('label', 'rank-label', 'Title (optional)', title),
      h('label', 'rank-label', 'Items, one per line', entry),
      note,
    )
    function select(key) {
      mode.select(key)
      if (key === 'custom') return swap(content, editor, hide)
      swap(content,
        count.el, choices.el,
        h('p', 'muted', 'Each round picks one surprise list from your categories.'),
        button('Start ranking', () => {
          const next = deck(choices.selected().flatMap(name => Object.entries(packs[name])))
          function newRound() {
            const [name, all] = next()
            play(name, shuffle(all).slice(0, count.value()), newRound)
          }
          newRound()
        }),
      )
    }
    select(custom ? 'custom' : 'packs')
    show(
      h('p', '', 'Rank one item at a time without knowing what’s next. Once you pick a spot, it’s locked.'),
      mode, content,
    )
  }

  function handOff(name, options, next) {
    show(
      h('div', 'card tint center stack', h('h2', '', 'Pass the phone'),
        h('p', '', 'The list is hidden. Hand the phone to the next person to rank it.')),
      button('I’m ready', () => play(name, shuffle(options), next)),
    )
  }

  function play(name, options, next) {
    let turn = 0
    const label = h('p', 'eyebrow')
    const prompt = h('div', 'rank-current card center')
    prompt.setAttribute('aria-live', 'polite')
    prompt.setAttribute('aria-atomic', 'true')
    const slots = h('div', 'rank-slots')

    function reveal() {
      label.textContent = `Item ${turn + 1} of ${options.length}`
      prompt.replaceChildren(label, h('h2','prompt',options[turn]))
    }

    function place(slot, position) {
      slot.disabled = true
      slot.replaceChildren(h('b', '', position), h('span', '', options[turn]), icon('lock-keyhole', 17))
      turn++
      if (turn < options.length) {
        reveal()
      } else {
        show(
          h('div', 'center', h('p', 'eyebrow', 'Final ranking'), h('h2', 'rank-title', name)),
          slots,
          next && button('New list', next),
          button('Pass & rank the same list', () => handOff(name, options, next), next ? 'secondary' : 'primary'),
          button(next ? 'Change settings' : 'Edit this list', () => setup(!next), 'plain options'),
        )
      }
    }

    for (let i = 1; i <= options.length; i++) {
      const slot = button(h('b', '', i), () => place(slot, i), 'rank-slot')
      slot.append(h('span', '', i === 1 ? 'Best' : i === options.length ? 'Worst' : 'Place here'), icon('plus', 20))
      slots.append(slot)
    }
    reveal()
    show(h('h2', 'center rank-title', name), prompt, slots)
  }

  setup(false)
}
