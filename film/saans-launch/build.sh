#!/bin/sh
# Rebuild the SAANS launch film from source: sh film/saans-launch/build.sh
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
PY=.venv/bin/python
$PY core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                 # 1. Kokoro narration, offline
$PY core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en   # 2. every line transcribes back
node core/render/events.mjs "$HERE"                                    # 3. timeline events for the mix
node core/render/readcheck.mjs "$HERE"                                 # 4. every on-screen text stays long enough to read
$PY "$HERE/mix.py"                                                     # 5. original score, foley, voice, ducking
$PY core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_en.srt"  # 6. subtitles
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"   # 7. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/saans-launch.mp4" 24 0   # 8. master at -14 LUFS
node core/render/still.mjs "$HERE" 56 --q nosub=1 --out "$HERE/out/poster" --prefix p_ && cp "$HERE/out/poster/p_56.jpg" "$HERE/poster.jpg"
