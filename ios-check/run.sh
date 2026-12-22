#!/bin/bash
# Types in the gallery's dialog with and without the keyboard fix, on a large and a small iPhone Simulator.
# Usage: ios-check/run.sh, from a clean clone of this branch after npm ci. Results go to ios-shots/.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd); work=$(mktemp -d); cd "$root"
devices=(); servers=()
hardware=$(defaults read com.apple.iphonesimulator ConnectHardwareKeyboard 2>/dev/null || echo unset)
tidy() {
  for p in ${servers[@]+"${servers[@]}"}; do kill "$p" 2>/dev/null || true; done
  for d in ${devices[@]+"${devices[@]}"}; do xcrun simctl shutdown "$d" 2>/dev/null || true; xcrun simctl delete "$d" || true; done
  if [ "$hardware" = unset ]; then defaults delete com.apple.iphonesimulator ConnectHardwareKeyboard 2>/dev/null || true
  else defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool "$([ "$hardware" = 1 ] && echo true || echo false)"; fi
}
trap tidy EXIT
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
npx vite build gallery --outDir "$work/after" --emptyOutDir >/dev/null
git checkout -q origin/main -- src
npx vite build gallery --outDir "$work/before" --emptyOutDir >/dev/null
git checkout -q -f HEAD -- src
for v in before after; do cat ios-check/probe.html >> "$work/$v/index.html"; done
(cd "$work/before" && exec python3 -m http.server 4401 --bind 127.0.0.1 2> "$work/before.log" >/dev/null) & servers+=($!)
(cd "$work/after" && exec python3 -m http.server 4402 --bind 127.0.0.1 2> "$work/after.log" >/dev/null) & servers+=($!)
(cd ios-check && "${XCODEGEN:-xcodegen}" >/dev/null)
rm -rf ios-shots; mkdir ios-shots
xcodebuild build-for-testing -project ios-check/KeyboardCheck.xcodeproj -scheme KeyboardCheck -destination 'generic/platform=iOS Simulator' -derivedDataPath "$work/dd" > "$work/build.log" 2>&1 || { tail -40 "$work/build.log"; exit 1; }
tests=$(ls "$work"/dd/Build/Products/*.xctestrun)
check() {
  code=0; mkdir "ios-shots/$1"
  xcodebuild test-without-building -xctestrun "$tests" -destination "id=$2" -resultBundlePath "$work/$1.xcresult" -parallel-testing-enabled NO > "$work/$1.log" 2>&1 || code=$?
  { echo "== $1, exit $code"; grep -E 'FRAMES|SAVE|error:|Test Case|\*\* ' "$work/$1.log" | cut -c1-600; } > "ios-shots/$1/results.txt" || true
  xcrun xcresulttool export attachments --path "$work/$1.xcresult" --output-path "$work/shots-$1" >/dev/null
  cp "$work/shots-$1/manifest.json" "ios-shots/$1/"
  for f in "$work/shots-$1"/*.png; do sips -s format jpeg -Z 1000 "$f" --out "ios-shots/$1/$(basename "$f" .png).jpg" >/dev/null; done
}
runs=()
for t in iPhone-17-Pro iPhone-SE-3rd-generation; do
  id=$(xcrun simctl create "Keyboard check $t" "com.apple.CoreSimulator.SimDeviceType.$t"); devices+=("$id")
  xcrun simctl boot "$id"; xcrun simctl bootstatus "$id" >/dev/null
  xcrun simctl spawn "$id" defaults write com.apple.keyboard.preferences DidShowContinuousPathIntroduction -bool true
  check "$t" "$id" & runs+=($!)
done
for r in "${runs[@]}"; do wait "$r" || true; done
grep -h PROBE "$work"/{before,after}.log | sed 's/.*PROBE?//;s/ HTTP.*//' > ios-shots/probe.txt || true
cat ios-shots/*/results.txt
