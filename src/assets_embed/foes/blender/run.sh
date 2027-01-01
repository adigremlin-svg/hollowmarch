#!/bin/bash
# run.sh [-q] KEY...: four at a time, short log
cd /tmp/work/foes; Q=""; [ "$1" = "-q" ] && Q="-q" && shift; [ "$1" = "-s" ] && Q="-s" && shift
printf '%s\n' "$@" | xargs -P4 -I{} sh -c "OMP_NUM_THREADS=1 ../v/bin/python make.py {} $Q > out/{}.log 2>&1; grep -E \"^\\{|FAIL|Error|error\" out/{}.log | tail -4"
