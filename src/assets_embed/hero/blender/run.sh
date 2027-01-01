#!/bin/bash
# run.sh [-q|-s] KEY...: four at a time
H=$(dirname "$(readlink -f "$0")"); Q=""; case "$1" in -q|-s) Q=$1; shift;; esac; mkdir -p /tmp/work/hero
printf '%s\n' "$@" | xargs -P4 -I{} sh -c "OMP_NUM_THREADS=1 /tmp/work/v/bin/python $H/make.py {} $Q > /tmp/work/hero/{}.log 2>&1; grep -E \"^\\{|FAIL|Error|error\" /tmp/work/hero/{}.log | tail -3"
