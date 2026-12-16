#!/bin/bash
# Runs the headless tests: editing commands (list continuation, Tab, formatting shortcuts), what the spell checker
# skips, and the Markdown cheat sheet (content, search, and that its examples render the way it says).
set -euo pipefail
cd "$(dirname "$0")/.."

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
swiftc -O -o "$OUT/editing-tests" Sources/MDEditor/MarkdownTextView.swift Sources/MDEditor/SpellScope.swift Tests/EditingTests/main.swift
"$OUT/editing-tests"

echo
echo "Spell checking:"
swiftc -O -o "$OUT/spell-tests" Sources/MDEditor/SpellScope.swift Tests/SpellTests/main.swift
"$OUT/spell-tests"

echo
echo "Cheat sheet:"
swiftc -O -o "$OUT/cheatsheet-tests" Tests/CheatSheet/main.swift
"$OUT/cheatsheet-tests" "$(pwd)"
