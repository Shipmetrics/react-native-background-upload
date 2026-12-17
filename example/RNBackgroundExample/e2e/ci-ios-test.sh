#!/bin/bash
# Run the Detox iOS test on a CI runner.
#
# Boots one simulator by UDID, runs Detox against exactly that simulator and
# repeats the run ONCE, after rebooting the simulator, if (and only if) Detox
# hung in its setup (see is-detox-setup-hang.sh). A real test failure is never
# repeated.
set -u
cd "$(dirname "$0")/.."

ARTIFACTS="${DETOX_ARTIFACTS_DIR:-artifacts}"
mkdir -p "$ARTIFACTS"

# Runner images change their simulators; use the first iPhone available.
read -r UDID NAME < <(xcrun simctl list devices available -j |
  jq -r '[.devices[][] | select(.name | startswith("iPhone"))][0] | "\(.udid) \(.name)"')
if [ -z "${UDID:-}" ]; then
  echo "No iPhone simulator available" >&2
  exit 1
fi
echo "Simulator: $NAME ($UDID)"

# Detox 20 resolves the simulator through .detoxrc.js, by this UDID.
export DETOX_IOS_UDID="$UDID"

boot() {
  # The first boot of a fresh iOS 26 simulator can outlast Detox's 300 s setup
  # timeout, so it is done here, before Detox starts its clock.
  xcrun simctl boot "$UDID" || true
  time xcrun simctl bootstatus "$UDID" -b
}

run() {
  # trace level: a setup hang logs nothing at info level.
  yarn e2e/test/ios --loglevel trace --record-logs failing \
    --artifacts-location "$ARTIFACTS" 2>&1 | tee "$ARTIFACTS/attempt-$1.log"
  return "${PIPESTATUS[0]}"
}

boot
run 1
status=$?

if [ "$status" -ne 0 ] && e2e/is-detox-setup-hang.sh "$ARTIFACTS/attempt-1.log"; then
  echo "::warning::Detox hung in its setup (attempt 1); rebooting the simulator and repeating once"
  xcrun simctl shutdown "$UDID" || true
  boot
  run 2
  status=$?
fi

exit "$status"
