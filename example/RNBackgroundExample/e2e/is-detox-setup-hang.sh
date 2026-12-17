#!/bin/bash
# Exit 0 if the Detox output in $1 is a setup hang, 1 otherwise.
#
# A setup hang is Detox never getting past its own init: jest-circus reports
# the "setup" event timeout and not one test ran. Anything else (a failed
# assertion, a crash, a build error, a passed run) is not a hang and must not
# be repeated.
log="$1"

grep -Eq 'Exceeded timeout of [0-9]+ms while handling jest-circus "setup" event' "$log" || exit 1
# A test that ran and passed means Detox did get past setup.
grep -Eq 'RNBackgroundUploadExample: .* \[OK\]' "$log" && exit 1
exit 0
