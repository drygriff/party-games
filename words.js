// Each prompt works on its own, without the category label.
const animals = [
  "Kangaroo", "Giraffe", "Jellyfish", "Peacock", "Penguin", "Octopus",
  "Shark", "Flamingo", "Hedgehog", "Lobster", "Elephant", "Butterfly",
  "Rabbit", "Dolphin", "Crocodile", "Snail", "Camel", "Frog",
  "Eagle", "Walrus", "Seahorse", "Gorilla", "Bat", "Ostrich",
];

const snacks = [
  "Popcorn", "Watermelon", "Pretzel", "Birthday cake", "Croissant", "Burrito",
  "Ice cream cone", "Hot dog", "Sushi", "Chicken wings", "Pancakes", "Donut",
  "Pizza", "Avocado", "Pineapple", "Cupcake", "French fries", "Taco",
  "Fried egg", "Chocolate bar", "Spaghetti", "Banana", "Hamburger", "Waffle",
];

const places = [
  "Airport", "Library", "Lighthouse", "Castle", "Aquarium", "Skate park",
  "Hospital", "Playground", "Movie theater", "Campsite", "Bowling alley", "Farm",
  "Train station", "Bakery", "School", "Swimming pool", "Treehouse", "Gas station",
  "Amusement park", "Beach", "Igloo", "Haunted house", "Zoo", "Supermarket",
];

const jobs = [
  "Firefighter", "Ballet dancer", "Flight attendant", "Lifeguard",
  "Orchestra conductor", "Dentist", "Hairdresser", "News anchor",
  "Astronaut", "Pizza chef", "Mechanic", "Fashion model",
  "Photographer", "DJ", "Lumberjack", "Painter",
  "Tattoo artist", "Farmer", "Surgeon", "Construction worker",
  "Dog walker", "Referee", "Bus driver", "Mime",
];

export const charades = {
  Everyday: [
    "Brushing your teeth", "Making the bed", "Taking a selfie", "Folding laundry",
    "Pushing a shopping cart", "Eating soup", "Blowing up a balloon", "Raking leaves",
    "Opening a present", "Flossing", "Painting a wall", "Taking a shower",
    "Peeling a banana", "Putting on mascara", "Washing dishes", "Mowing the lawn",
    "Vacuuming", "Rocking a baby to sleep", "Watering plants", "Chopping onions",
    "Tying your shoes", "Making a sandwich", "Shaving", "Checking the mailbox",
  ],
  Sports: [
    "Archery", "Ice skating", "Surfing", "Boxing", "Bowling", "Rowing",
    "Playing tennis", "Fencing", "Golf", "Snowboarding", "Synchronized swimming", "Darts",
    "Lifting weights", "Climbing a rope", "Shooting a free throw", "Jumping rope",
    "Playing table tennis", "Riding a horse", "Serving a volleyball", "Scuba diving",
    "Playing pool", "Hurdles", "Hitting a home run", "Catching a fish",
  ],
  Jobs: jobs,
  Animals: [
    "A crab walking sideways", "A cat coughing up a hairball", "A howling wolf",
    "A chicken laying an egg", "A penguin sliding on ice", "A dog chasing its tail",
    "A bear catching salmon", "A gorilla beating its chest", "A cobra about to strike",
    "A flamingo balancing", "A squirrel burying a nut", "A mosquito looking for blood",
    "A seal clapping", "A hen pecking at seeds", "A kangaroo with a baby",
    "A turtle hiding in its shell", "A peacock showing off", "A spider spinning a web",
    "A dog shaking off water", "A cat playing with yarn", "A snail crossing the road",
    "A sloth climbing a tree", "A horse jumping a fence", "A butterfly landing on a flower",
  ],
  Mishaps: [
    "Dropping your phone in the toilet", "Slipping on a banana peel", "Hitting your thumb with a hammer",
    "Eating a very hot pepper", "Being chased by bees", "Getting tangled in a hammock",
    "Sitting on wet paint", "Getting gum on your shoe", "Walking into a glass door",
    "Getting shampoo in your eyes", "Burning the toast", "Missing the bus",
    "Losing a contact lens", "Getting caught in the rain", "Trying to open a stuck jar",
    "Finding a spider in your bed", "Stepping on a toy in the dark", "Having the hiccups",
    "Falling asleep in class", "Being locked out", "Breaking a shoelace",
    "Getting a brain freeze", "Running out of toilet paper", "Sneezing while carrying drinks",
  ],
  Fantasy: [
    "Brewing a magic potion", "Turning into a werewolf", "Flying on a broomstick",
    "Riding a dragon", "Waking up in a coffin", "Finding a genie in a lamp",
    "Getting bitten by a vampire", "Fighting a sea monster", "Growing a second head",
    "Walking like a zombie", "Pulling a sword from a stone", "Casting a spell",
    "Becoming invisible", "Seeing a ghost", "Sprouting wings",
    "Rubbing a crystal ball", "A ghost walking through a wall", "A robot running out of power",
    "Digging up pirate treasure", "Shrinking to the size of an ant", "Meeting an alien",
    "Battling a giant", "A dragon breathing fire", "A mermaid brushing her hair",
  ],
  "On stage": [
    "Playing air guitar", "Hula hooping", "Accepting an award",
    "Singing opera", "Juggling flaming torches", "Walking a tightrope",
    "Doing stand-up comedy", "Playing the violin", "Pulling a rabbit out of a hat",
    "Breakdancing", "Starting a drum solo", "Taming a lion",
    "Playing the flute", "Doing the moonwalk", "Winning a beauty pageant",
    "Playing the accordion", "Spinning plates", "Singing into a hairbrush",
    "Playing the piano", "Doing a puppet show", "Swallowing a sword",
    "Dancing the tango", "Playing the bagpipes", "Taking a bow",
  ],
};

export const drawing = {
  Animals: animals,
  Food: snacks,
  Things: [
    "Umbrella", "Toothbrush", "Camera", "Teddy bear", "Key", "Alarm clock",
    "Backpack", "Sunglasses", "Crown", "Guitar", "Magnifying glass", "Mailbox",
    "Scissors", "Ladder", "Toilet", "Flashlight", "Headphones", "Piggy bank",
    "Shoe", "Wristwatch", "Light bulb", "Pacifier", "Paper clip", "Trophy",
  ],
  Places: places,
  Transport: [
    "Bicycle", "Hot air balloon", "Submarine", "Sailboat", "Rocket", "Fire engine",
    "Airplane", "Skateboard", "Helicopter", "Tractor", "Ambulance", "Scooter",
    "School bus", "Taxi", "Steam train", "Canoe", "Motorcycle", "Space station",
    "Pirate ship", "Monster truck", "Tow truck", "Cable car", "Unicycle", "Parachute",
  ],
  Nature: [
    "Rainbow", "Mushroom", "Palm tree", "Lightning", "Tornado", "Volcano",
    "Snowflake", "Cactus", "Waterfall", "Rose", "Pine cone", "Sunflower",
    "Island", "Shooting star", "Acorn", "Mountain", "Spiderweb", "Beehive",
    "Sand dune", "Crescent moon", "Cloud", "Wave", "Feather", "Bird’s nest",
  ],
  Mashups: [
    "A cat in a top hat", "A shark with braces", "A ghost on a skateboard",
    "A worm lifting weights", "A snowman at the beach", "A dog driving a car",
    "A turtle with a jetpack", "A crying sun", "A pizza with wings",
    "A duck in rain boots", "A robot watering flowers", "A vampire at the dentist",
    "A fish walking a dog", "A pig in a bathtub", "A snake on a swing",
    "A spider wearing sneakers", "A unicorn eating noodles", "A bear taking a selfie",
    "A chicken in space", "A cactus playing guitar", "An octopus juggling",
    "A mermaid on a bicycle", "A banana with a mustache", "A frog playing drums",
  ],
};

export const impostor = {
  Places: places,
  Food: snacks,
  Animals: animals,
  Jobs: jobs,
  "At home": [
    "Microwave", "Washing machine", "Mirror", "Kitchen sink", "Bathtub", "Remote control",
    "Alarm clock", "Window", "Vacuum cleaner", "Bookshelf", "Candle", "Ceiling fan",
    "Freezer", "Shower", "Pillow", "Front door", "Dishwasher", "Laundry basket",
    "Kettle", "Toaster", "Coffee maker", "Couch", "Blanket", "Trash can",
  ],
  Events: [
    "Wedding", "Graduation", "First date", "Job interview", "Surprise party", "Road trip",
    "Karaoke night", "Fire drill", "Picnic", "Camping trip", "Concert", "School dance",
    "Family reunion", "Movie premiere", "Parade", "Sleepover", "Marathon", "Carnival",
    "New Year’s Eve", "Yard sale", "Moving day", "Barbecue", "Field trip", "Power outage",
  ],
  Hobbies: [
    "Gardening", "Knitting", "Rock climbing", "Birdwatching", "Fishing", "Baking",
    "Photography", "Chess", "Skateboarding", "Yoga", "Surfing", "Pottery",
    "Hiking", "Video games", "Painting", "Skiing", "Reading", "Archery",
    "Playing guitar", "Origami", "Stargazing", "Dancing", "Jigsaw puzzles", "Magic tricks",
  ],
};

// Short phrases leave room for the second speaker to imitate the reversed sounds.
const quickLines = [
  "Pass the butter", "Open the box", "Turn it up", "Follow my lead",
  "Take a seat", "Where’s my phone?", "Make a wish", "Meet me outside",
  "Give me five", "Watch your step", "That’s my bike", "Don’t look down",
  "Wait for me", "Hold my bag", "Please be quiet", "Look over there",
  "Keep the change", "What’s my name?", "Nice to meet you", "Check your pockets",
  "Wake me up", "It’s your turn", "Close the door", "One more time",
];

export const reverseWords = {
  "Short words": [
    "Moon", "Brick", "Soup", "Fish", "Jump", "Wave",
    "Bus", "Toast", "Leaf", "Star", "Cat", "Lamp",
    "Rose", "Cheese", "Ring", "Drum", "Shirt", "Bird",
    "Hat", "Dream", "Phone", "Fox", "Beach", "Boot",
  ],
  Animals: animals,
  Food: [
    "Popcorn", "Pancake", "Waffle", "Strawberry", "Peanut", "Cookie",
    "Potato", "Pizza", "Chocolate", "Marshmallow", "Apple", "Carrot",
    "Mustard", "Ketchup", "Lemon", "Yogurt", "Burrito", "Noodles",
    "Banana", "Sandwich", "Pepper", "Coconut", "Pretzel", "Taco",
  ],
  Actions: [
    "Whisper", "Shuffle", "Climbing", "Whistle", "Giggle", "Wiggle",
    "Tickle", "Tumble", "Clapping", "Tiptoe", "Salute", "Juggle",
    "Wobble", "Singing", "Dancing", "Swim", "Running", "Laughing",
    "Sneezing", "Roll", "Hopping", "Shake", "Chopping", "Spin",
  ],
  Objects: [
    "Mirror", "Bucket", "Candle", "Hammer", "Notebook", "Umbrella",
    "Pillow", "Pencil", "Charger", "Jacket", "Ticket", "Table",
    "Window", "Bicycle", "Glasses", "Toothbrush", "Bottle", "Camera",
    "Blanket", "Balloon", "Helmet", "Rocket", "Towel", "Wallet",
  ],
  "Long words": [
    "Helicopter", "Calculator", "Alligator", "Celebration", "Macaroni", "Watermelon",
    "Supermarket", "Motorcycle", "Spaghetti", "Cappuccino", "Television", "Harmonica",
    "Dinosaur", "Elevator", "Trampoline", "Hippopotamus", "Dictionary", "Broccoli",
    "Telescope", "Accordion", "Karaoke", "Unicycle", "Orchestra", "Pistachio",
  ],
};

export const reversePhrases = {
  "Quick lines": quickLines,
  Food: [
    "Extra cheese", "Hot potato", "Peanut butter", "Apple pie",
    "Crispy bacon", "Cherry soda", "Salty popcorn", "Blueberry muffin",
    "Chicken soup", "Chocolate milk", "Lemon cake", "Beans on toast",
    "Mint ice cream", "Banana bread", "Fried rice", "Taco Tuesday",
    "Pizza night", "Coffee break", "Fish and chips", "Scrambled eggs",
    "Gummy bears", "Orange juice", "Cheese dip", "French fries",
  ],
  Animals: [
    "Lazy dog", "Sleepy cat", "Rubber duck", "Pink flamingo",
    "Tiny frog", "Dancing bear", "Happy hippo", "Busy bee",
    "Purple cow", "Baby shark", "Jumping fish", "Flying pig",
    "Golden goose", "Hungry mouse", "Party animal", "Curious monkey",
    "Barking seal", "Angry chicken", "Fluffy bunny", "Woolly sheep",
    "Lucky horse", "White rabbit", "Speedy snail", "Loud parrot",
  ],
  "Going out": [
    "Party time", "Road trip", "Dance floor", "Last train",
    "Taxi ride", "Movie night", "Bumper cars", "Shopping bags",
    "Beach day", "Magic show", "Roller skates", "Front row",
    "Ticket booth", "Swimming pool", "Ferris wheel", "Picnic basket",
    "Live music", "Table for two", "Theme park", "Birthday party",
    "Fireworks show", "Fancy dinner", "Game night", "Bowling shoes",
  ],
  "Odd pairs": [
    "Space pirate", "Bubble beard", "Fuzzy pickle", "Disco pants",
    "Secret tunnel", "Plastic moon", "Pocket dragon", "Talking shoe",
    "Alien dentist", "Robot tears", "Jelly hat", "Banana phone",
    "Tiny tornado", "Magic socks", "Waffle castle", "Dizzy tree",
    "Bouncy nose", "Spooky spoon", "Pillow fort", "Lava lamp",
    "Cheese planet", "Invisible ink", "Singing chair", "Crooked crown",
  ],
  "Hard mode": [
    "I forgot my password", "Who ate my pizza?", "Show me your moves",
    "It’s raining cats and dogs", "The floor is lava", "Is that your car?",
    "My shoes are wet", "Let’s order some food", "See you next week",
    "Put your hands up", "I lost my keys", "Follow the yellow line",
    "Never trust a duck", "We need more snacks", "Stop the music",
    "That was too close", "Catch me if you can", "I need a nap",
    "What time is it?", "Let’s go to the park", "Don’t forget the milk",
    "My battery is low", "I love this song", "Can you hear me?",
  ],
};

export const lips = {
  "Quick lines": quickLines,
  Food: [
    "My pizza has no toppings", "Who finished the ice cream?", "Pass me the pepper",
    "My banana is bruised", "I want fries with that", "We’re out of milk",
    "That’s a very big sandwich", "There’s a fly in my soup", "I burnt the popcorn",
    "Do you like pickles?", "My waffle fell apart", "Save me a slice",
    "What’s for breakfast?", "Put the cake in the fridge", "This coffee tastes funny",
    "Don’t touch my noodles", "Can I have a bite?", "My mouth is on fire",
    "I ordered the fish", "Why is the bread blue?", "You have chocolate on your face",
    "We need more butter", "I’ll have the usual", "My burger is upside down",
  ],
  Animals: [
    "My dog ate my homework", "The cat is in the bathtub", "Never smile at a crocodile",
    "That fish looks familiar", "I think the parrot knows", "Do bears like honey?",
    "My hamster needs glasses", "There’s a bee in my hair", "Don’t wake the baby panda",
    "A monkey stole my wallet", "That duck is following us", "The chicken crossed the road",
    "I want a pet penguin", "Who let the goats in?", "Look at that fluffy tail",
    "My goldfish ran away", "The frog jumped in my pocket", "Please feed the turtles",
    "My puppy loves the beach", "A horse is at the door", "Give the bunny a carrot",
    "I can speak dolphin", "That spider has seven legs", "My snake needs a sweater",
  ],
  "Out & about": [
    "We missed the last bus", "I’m stuck in the elevator", "Which way to the beach?",
    "Please fasten your seat belt", "I forgot where we parked", "Let’s take the scenic route",
    "The movie starts at five", "Meet me by the fountain", "I’m looking for the bathroom",
    "The plane is taking off", "Two tickets please", "We’re going the wrong way",
    "I need a bigger suitcase", "We have a flat tire", "Where did you get that hat?",
    "Can you take our picture?", "The mall is closed", "I love this little town",
    "Are we there yet?", "My passport is at home", "This seat is taken",
    "I can see the ocean", "We’ve been here before", "Wait for the green light",
  ],
  "Plot twists": [
    "I’m your evil twin", "There’s a vampire downstairs", "My phone is haunted",
    "I know your secret", "The butler did it", "Someone stole the moon",
    "We’re trapped in a movie", "The baby can drive", "I can read your mind",
    "My reflection just waved", "The plants are listening", "We’re on the wrong planet",
    "There’s money in the freezer", "My shoes can talk", "It was a dream",
    "You’ve been here all along", "I came from the future", "The treasure is under the bed",
    "That’s a fake mustache", "My boss is a robot", "The floor is moving",
    "I’m invisible on Tuesdays", "The clown is behind you", "You won a million dollars",
  ],
  "Party talk": [
    "Turn up the music", "Show me your best dance", "Who brought the balloons?",
    "I made you a playlist", "Happy birthday to you", "The neighbors are complaining",
    "Can I bring a friend?", "You’re on my team", "Where are the party hats?",
    "Please pass the phone", "I forgot the rules", "We’re having a sleepover",
    "Who wants to go first?", "The cake is a surprise", "I love your outfit",
    "Put on my favorite song", "Everyone squeeze in for a photo", "I call a rematch",
    "Don’t pop the balloons", "Save the last dance for me", "That was my best move",
    "No peeking please", "I think you’re cheating", "One last round",
  ],
  "Tongue twisters": [
    "Four fluffy feathers", "Big blue bubbles", "Five very fine violets",
    "Pink paint on purple paper", "Seven slippery slippers", "Fresh fruit for Friday",
    "A proper copper pot", "Three free throws", "Six sticky socks",
    "Wild white wolves", "Black bugs bite", "Brave bakers bake bread",
    "Red leather yellow leather", "Cheap sheep sleep", "Wobbly wheels wobble wildly",
    "Twelve tiny toasted tacos", "Fuzzy peaches feel funny", "Green grapes grow slowly",
    "A noisy oyster", "Double bubble gum", "Little lizards lick lemons",
    "Fat frogs flip fast", "Pretty puppies play piano", "She sells seashells",
  ],
};
