#!/bin/bash
# lock.sh take NAME [max seconds] | free NAME | who
L=/tmp/build.lock
case "$1" in
 take) for i in $(seq 1 $(( ${3:-100} / 2 ))); do if mkdir $L 2>/dev/null; then echo "$2" > $L/owner; date +%T >> $L/owner; echo "LOCK YOURS ($2)"; exit 0; fi; sleep 2; done; echo "BUSY, held by: $(tr '\n' ' ' < $L/owner 2>/dev/null || echo unnamed)"; exit 1;;
 free) if [ "$(head -1 $L/owner 2>/dev/null)" = "$2" ]; then rm -f $L/owner; rmdir $L && echo "FREED"; else echo "NOT YOURS: $(head -1 $L/owner 2>/dev/null)"; exit 1; fi;;
 who) [ -d $L ] && { cat $L/owner 2>/dev/null || echo unnamed; ls -ld --time-style=+%T $L; } || echo free;;
esac
