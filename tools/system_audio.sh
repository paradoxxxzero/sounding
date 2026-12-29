#!/usr/bin/env bash
#
# Expose PipeWire/PulseAudio system audio as a browser-capturable input device.
#
# Browsers filter out ".monitor" sources from enumerateDevices(), so you cannot
# getUserMedia() a sink monitor directly. This script works around that by:
#
#   1. creating a null sink that acts as a mixer,
#   2. looping every real sink's monitor into it (so audio from any output
#      device is captured, regardless of which one is default),
#   3. remapping the null sink's monitor to a source with a custom name,
#      which browsers DO list as an audio input.
#
# The visualizer looks for the device by its description ("SystemAudioLoopback").
#
# Idempotent: re-running tears down the previous setup and recreates it.
# Requires: pipewire-pulse (pactl). No root needed.

set -euo pipefail

SOURCE_NAME="system_audio"
SOURCE_DESC="SystemAudioLoopback"
NULL_SINK="sounding_vis_mix"
STATE_FILE="${XDG_RUNTIME_DIR:-/tmp}/sounding-system-audio.state"

if ! command -v pactl >/dev/null 2>&1; then
  echo "error: pactl not found. This script needs pipewire-pulse (the PulseAudio compatibility layer)." >&2
  exit 1
fi

# --- tear down a previous run, if any ---
if [ -f "$STATE_FILE" ]; then
  while read -r mod_id; do
    [ -n "$mod_id" ] && pactl unload-module "$mod_id" >/dev/null 2>&1 || true
  done < "$STATE_FILE"
  rm -f "$STATE_FILE"
fi

MODULE_IDS=()

# --- 1. null sink as mixer ---
MODULE_IDS+=("$(pactl load-module module-null-sink \
  sink_name="$NULL_SINK" \
  sink_properties=device.description="${SOURCE_DESC} (mix)")")

# --- 2. loop every real sink's monitor into the null sink ---
looped=0
for sink in $(pactl list sinks short | awk '{print $2}'); do
  [ "$sink" = "$NULL_SINK" ] && continue
  if mod_id=$(pactl load-module module-loopback \
      source="${sink}.monitor" sink="$NULL_SINK" latency_msec=20 2>/dev/null); then
    MODULE_IDS+=("$mod_id")
    looped=$((looped + 1))
  fi
done

if [ "$looped" -eq 0 ]; then
  echo "error: no sink monitors found to loop back. Is audio actually configured?" >&2
  exit 1
fi

# --- 3. remap to a browser-visible source ---
MODULE_IDS+=("$(pactl load-module module-remap-source \
  master="${NULL_SINK}.monitor" \
  source_name="$SOURCE_NAME" \
  source_properties=device.description="$SOURCE_DESC")")

# --- record module ids so the next run can tear down cleanly ---
: > "$STATE_FILE"
for id in "${MODULE_IDS[@]}"; do
  echo "$id" >> "$STATE_FILE"
done

echo "System audio loopback ready."
echo "  looped sinks : $looped"
echo "  browser device label: $SOURCE_DESC"
echo "  module ids   : ${MODULE_IDS[*]}"