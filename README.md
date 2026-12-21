# Dry’s Party Games

[Open the game picker](https://drygriff.github.io/party-games/)

A collection of games and tools for groups sharing one phone. Built with HTML,
CSS and JavaScript modules. GitHub Pages publishes the repository root on
`main`. No build step or server-side app is needed.

## Playing

- Pick **Groups** to paste or type names, separated by commas or new lines.
  Use **Reorder** to move or shuffle lines before saving.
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

## Running a tournament

1. Open **Team generator** and choose your players. Set a team count or maximum
   team size. **Balanced** uses skill estimates from 1 to 5. For uneven sides
   you can balance total or average skill. Tap names to move or swap players,
   or tap team headings to rename teams.
2. Choose **Start tournament**. For individual play, open **Tournament**
   directly. Teams can also play Charades or Random Debate, or use the
   standalone scoreboard.
3. Run a round robin, a knockout, or a round robin followed by a seeded
   bracket. Choose how many qualify. Standings use wins, point difference,
   points scored and then original seed. Winner-only matches add no points.
4. Single elimination offers a third-place game or a separate consolation
   bracket for those who lose their first bracket match, with at least four
   entrants. Double elimination gives every entrant two losses before they
   are out, including a reset final if needed.
5. Pick winners directly or keep score. Optionally set a target and a
   two-point winning margin. Confirm the result, or keep playing and finish
   manually. **Edit** changes scores after you save. **Match history** shows
   previous results. **Undo last match** reopens the previous result.

An active tournament keeps its own copy of the lineup and match scores.
Resume it from **Tournament** on the same device. Using names without saving
limits the entire tournament to the current page session.

## Development

Run `python3 -m http.server 8000` from the repository root and open
http://localhost:8000. Use HTTPS for microphone access on another device.

Run `node test/tournament.test.mjs` with Node 22.7 or newer to check tournament rules.

Register games and tools in `app.js`. Each opens a setup function and draws its
own screens with `show()` from `ui.js`. Use `onLeave()` to stop timers or release
resources when the player navigates away. Keep links and asset paths relative
so they work under the GitHub Pages project path.

Shared word lists are in `words.js` and conversation prompts in `topics.js`.
Lobbyist and Blind Rankings keep their specialized prompts in `hidden.js`
and `rank.js`. Each category maps to an array of prompts or pairs of choices.

Fredoka, Nunito and Lucide icons are served locally. Their licenses are in
`assets/`.
