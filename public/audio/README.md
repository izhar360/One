# Custom Audio Assets for "One"

Drop your custom sound files into this directory (`public/audio/`). The application automatically detects them and seamlessly switches from the built-in ambient synthesizer to your audio files.

Supported extensions: `.mp3`, `.wav`, `.ogg`, `.m4a`, `.webm`

## Recognized Filenames

### TV & Mechanical Interactions
- `power-on.<ext>` — Played once when turning on the CRT television
- `dial-click.<ext>` — Crisp tactile click played each time the rotary dial snaps to a channel
- `static.<ext>` — Brief CRT static/tuning burst played during channel transitions

### Channel Ambient Soundscapes (Looped & Crossfaded)
- `ch1.<ext>` — **Channel 1 · Physical Body** (grounded, rhythmic, heartbeat / earthly life)
- `ch2.<ext>` — **Channel 2 · Psychology** (shifting emotional weather / mind currents)
- `ch3.<ext>` — **Channel 3 · Astral** (celestial / cosmic / shimmering archetypes)
- `ch4.<ext>` — **Channel 4 · Soul** (warm, intimate, quiet presence)
- `ch5.<ext>` — **Channel 5 · The One** (expansive harmonic resonance / unity)
- `ch6.<ext>` — **Channel 6 · The Void** (optional near-silence or subtle breath before sound)

> Tip: You can provide only the files you have (e.g., just `dial-click.wav` and `ch1.mp3`–`ch5.mp3`); any missing slots gracefully fall back to the built-in Web Audio sound design.
