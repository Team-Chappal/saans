#!/bin/sh
# Rebuild "One Breath at a Time" from source: sh film/saans-story/build.sh
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
sh "$HERE/tools/fonts.sh"
cd "$LIB"
PY=.venv/bin/python
$PY core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                 # 1. Kokoro af_bella narration, offline
$PY core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en   # 2. every line transcribes back
node core/render/events.mjs "$HERE"                                    # 3. timeline events for the mix
node core/render/readcheck.mjs "$HERE"                                 # 4. every on-screen text stays long enough to read
$PY "$HERE/mix.py"                                                     # 5. cool-jazz score, foley, ambience, voice
$PY core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"  # 6. subtitles
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"   # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/one-breath-at-a-time.mp4" 24 1   # 8. master at -14 LUFS, light print grain
node core/render/still.mjs "$HERE" 84 --q nosub=1 --out "$HERE/out/poster" --prefix p_ && cp "$HERE/out/poster/p_84.jpg" "$HERE/poster.jpg"
