#!/bin/sh
# CHORE-007 AC1/AC2 checks (work record); run from the repository root
grep -q '"apiRuntime": "node:22"' staticwebapp.config.json || exit 1
grep -q 'Node 22' README.md || exit 2
grep '^| A1 ' docs/architecture.md | grep -q 'node:22' || exit 3
grep '^| A1 ' docs/architecture.md | grep -q 'Node 22' || exit 6
grep '^| CG38 ' docs/coding-guidelines.md | grep -q 'node:22' || exit 4
if grep -n 'node:18\|Node 18' README.md docs/architecture.md docs/coding-guidelines.md staticwebapp.config.json | grep -v '^docs/architecture.md:[0-9]*:- 20[0-9][0-9]-'; then exit 5; fi
exit 0
