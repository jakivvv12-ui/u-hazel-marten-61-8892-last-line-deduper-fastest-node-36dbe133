# Last-Line Deduper

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/jakivvv12-ui/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/jakivvv12-ui/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Entry for the make.fun bounty: https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133

`main.ts` (Node 22, built-ins only) reads the single `/input/<id>.in` file and
writes `/output/<id>.out` keeping, for each distinct line, only its last
occurrence, in order of those last occurrences, byte-exact.

It scans the buffer backward once, hashing each line (FNV-1a over the reversed
bytes, so scanning and hashing are the same pass) into a custom open-addressing
table. Every hash match is verified byte for byte before a copy is dropped, so
hash collisions and same-length/same-ends lines stay correct. Kept lines are
then copied out in reverse order of discovery. No per-line string allocation.
