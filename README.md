# Dry’s Party Games

[Open the game picker](https://drygriff.github.io/party-games/)

A collection of games and tools for groups sharing one phone. Built with HTML,
CSS and JavaScript modules. GitHub Pages publishes the repository root on
`main`. No build step or server-side app is needed.

## Playing

- Pick **Groups** to paste or type names, separated by commas or new lines.
  Tap a saved group to use it across games. In a game, tap names to sit players
  out for that round, or select **Use numbers**.
- In a category picker, **All** uses the full set. Tap one or more categories
  to narrow the set. Prompts shuffle without repeating until the deck runs out.
- Hold a private card to read it, then release before handing over the phone.
  With a keyboard, hold Space or Enter on the card.
- Scoreboards, teams and tournaments each have a resume option. Starting a
  new session replaces that tool’s previous session. Groups and tool sessions
  use browser storage on this device. One-time names stay in memory.
- Reverse speech requires a microphone and a browser with MediaRecorder and
  Web Audio support. Each clip is limited to ten seconds. The game processes
  recordings locally and discards them when the round ends.

## Development

Run `python3 -m http.server 8000` from the repository root and open
http://localhost:8000. Use HTTPS for microphone access on another device.

Register games and tools in `app.js`. Each opens a setup function and draws its
own screens with `show()` from `ui.js`. Use `onLeave()` to stop timers or release
resources when the player navigates away. Keep links and asset paths relative
so they work under the GitHub Pages project path.

Shared word lists are in `words.js` and conversation prompts in `topics.js`.
Lobbyist and Blind Rankings keep their specialized prompts in `hidden.js`
and `rank.js`. Each category maps to an array of prompts or pairs of choices.

Fredoka, Nunito and Lucide icons are served locally. Their licenses are in
`assets/`.
