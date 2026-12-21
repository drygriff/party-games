import { h, button, show, onLeave, categories, deck, hold, icon } from './ui.js'
import { reverseWords, reversePhrases } from './words.js'

const maxSeconds = 10

function microphoneError(error) {
  switch (error.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Allow microphone access in your browser’s site settings, then try again.'
    case 'NotFoundError':
      return 'No microphone found. Check your audio input and try again.'
    case 'NotReadableError':
      return 'The microphone is busy. Close other apps using it and try again.'
    case 'EncodingError':
      return 'Couldn’t read that clip. Try a slightly longer recording.'
    default:
      return 'Couldn’t record. Check your microphone and try again.'
  }
}

// Keep the browser’s native recording format. Only reverse decoded PCM samples.
async function reversedAudio(context, chunks) {
  const bytes = await new Blob(chunks).arrayBuffer()
  const audio = await context.decodeAudioData(bytes)
  for (let i = 0; i < audio.numberOfChannels; i++) {
    audio.getChannelData(i).reverse()
  }
  return audio
}

function stopTracks(stream) {
  stream?.getTracks().forEach(track => track.stop())
}

export function reverse() {
  const words = categories(reverseWords)
  const phrases = categories(reversePhrases)
  const available = window.AudioContext && window.MediaRecorder && navigator.mediaDevices?.getUserMedia
  let bank, next, prompt, sample, clue
  let context, playing, take

  function setup(selection) {
    bank = selection
    function mode(name, choice) {
      const toggle = button(name, () => setup(choice), 'chip')
      toggle.setAttribute('aria-pressed', String(bank === choice))
      return toggle
    }
    const start = button('Start round', () => {
      next = deck(bank.pool())
      newRound()
    })
    start.disabled = !available
    show(
      h('p', '', 'Record a secret word or phrase. Copy how it sounds backwards, then let someone guess from your reversed imitation.'),
      h('div', 'row', mode('Words', words), mode('Phrases', phrases)),
      bank.el,
      h('p', 'muted', available
        ? 'Clips stay on this device and disappear when you leave or start a new round.'
        : 'Recording needs a browser with microphone support. Open this page over HTTPS in Safari or Chrome.'),
      start
    )
  }

  function newRound() {
    stopPlaying()
    sample = clue = null
    prompt = next()
    speaker()
  }

  function action(symbol, label) {
    return [icon(symbol, 18), label]
  }

  function speaker(message) {
    const subject = bank === words ? 'word' : 'phrase'
    show(
      h('div', 'stack center',
        h('p', 'eyebrow', '1 of 3 · Speaker'),
        h('h2', '', 'Say it out loud'),
        h('p', '', 'Move out of earshot of the guesser. Read the secret ' + subject + ', then record it in your normal voice.')
      ),
      hold(prompt),
      message,
      button(action('mic', 'Record ' + subject), () => record(speaker, audio => {
        sample = audio
        imitate()
      })),
      button('Skip ' + subject, newRound, 'plain')
    )
  }

  function imitate(message) {
    show(
      h('div', 'card tint stack center',
        h('p', 'eyebrow', '2 of 3 · Same speaker'),
        h('h2', '', 'Copy the sound'),
        h('p', '', 'Listen to your recording backwards, then record your best imitation. Keep the guesser out of earshot.'),
        playback(sample, 'Play backwards')
      ),
      message,
      button(action('mic', 'Record imitation'), () => record(imitate, audio => {
        clue = audio
        guess()
      })),
      button('Redo first recording', () => {
        stopPlaying()
        speaker()
      }, 'plain')
    )
  }

  function guess() {
    show(
      h('div', 'card tint stack center',
        h('p', 'eyebrow', '3 of 3 · Guesser'),
        h('h2', '', 'Pass to the guesser'),
        h('p', '', 'Play the imitation in reverse. What was the original ' + (bank === words ? 'word' : 'phrase') + '?'),
        playback(clue, 'Play the clue')
      ),
      button('Reveal answer', () => {
        stopPlaying()
        show(
          h('div', 'card tint stack center',
            h('p', 'eyebrow', 'The answer was'),
            h('h2', 'prompt', prompt),
            playback(clue, 'Replay the clue')
          ),
          button('Next round', newRound)
        )
      }),
      button('Redo imitation', () => {
        stopPlaying()
        imitate()
      }, 'plain')
    )
  }

  function stopPlaying() {
    playing?.stop()
    playing = null
  }

  function playback(buffer, label) {
    const play = button(action('play', label), async () => {
      if (playing) {
        stopPlaying()
        return
      }
      const source = context.createBufferSource()
      playing = source
      source.buffer = buffer
      source.connect(context.destination)
      play.replaceChildren(...action('square', 'Stop playback'))
      source.onended = () => {
        if (source !== playing && playing) return
        playing = null
        play.replaceChildren(...action('play', label))
      }
      try {
        source.start()
        await context.resume()
      } catch {
        if (source !== playing) return
        stopPlaying()
        play.textContent = 'Try playback again'
      }
    }, 'secondary')
    return play
  }

  function cancel() {
    if (!take) return
    const current = take
    take = null
    current.stop?.()
    current.back()
  }

  async function record(back, onSuccess) {
    stopPlaying()
    const current = { back }
    take = current
    const cancelButton = button('Cancel', cancel, 'plain')
    show(h('p', 'center', 'Waiting for microphone access…'), cancelButton)
    try {
      context ??= new AudioContext()
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // Permission may arrive after navigating away or cancelling.
      if (take !== current) {
        stopTracks(stream)
        return
      }
      current.stop = () => stopTracks(stream)
      const recorder = new MediaRecorder(stream)
      const chunks = []
      const done = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => chunks.push(event.data)
        recorder.onstop = resolve
        recorder.onerror = event => reject(event.error)
      })
      const timer = h('h2', 'prompt', '0 / ' + maxSeconds + ' s')
      timer.setAttribute('role', 'timer')
      recorder.start()
      const start = performance.now()
      const interval = setInterval(() => {
        const elapsed = Math.floor((performance.now() - start) / 1000)
        timer.textContent = elapsed + ' / ' + maxSeconds + ' s'
        if (elapsed >= maxSeconds) current.stop()
      }, 200)
      current.stop = () => {
        clearInterval(interval)
        if (recorder.state !== 'inactive') recorder.stop()
        stopTracks(stream)
      }
      show(
        h('div', 'card stack tint center', h('p', 'eyebrow', 'Recording'), timer),
        button(action('square', 'Stop recording'), current.stop),
        cancelButton
      )
      await done
      current.stop()
      if (take !== current) return
      show(h('p', 'center', 'Reversing audio…'), cancelButton)
      const audio = await reversedAudio(context, chunks)
      if (take !== current) return
      take = null
      onSuccess(audio)
    } catch (error) {
      if (take !== current) return
      current.stop?.()
      take = null
      const message = h('p', 'center', microphoneError(error))
      message.setAttribute('role', 'alert')
      back(message)
    }
  }

  function pause() {
    stopPlaying()
    cancel()
  }
  function handleVisibility() {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', handleVisibility)
  window.addEventListener('pagehide', pause)
  onLeave(() => {
    document.removeEventListener('visibilitychange', handleVisibility)
    window.removeEventListener('pagehide', pause)
    stopPlaying()
    const current = take
    take = null
    current?.stop?.()
    context?.close()
  })
  setup(words)
}
