#!/bin/bash
# Fully detached dev server launcher
cd /home/z/my-project
rm -f dev.log
# Double-fork daemonization
nohup setsid ./node_modules/.bin/next dev -p 3000 > dev.log 2>&1 < /dev/null &
# Disown so it survives shell exit
disown
echo "Started dev server"
