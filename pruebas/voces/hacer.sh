#!/bin/bash
# OU=<carpeta de OpenUtau-Chiaki> TRABAJO=<carpeta temporal> bash hacer.sh <tónica> <n|c> [ids]
# Graba con CHiAKi. Después: python3 cortar.py <tónicas>, y node medir.js <tónica><n|c> para revisar la afinación.
A=$(cd "$(dirname "$0")" && pwd); export PEXP=${PEXP:-50} OU; N=$1$2; cd "$TRABAJO" || exit 1
node "$A/partitura.js" $1 $2 $3 && "$OU/OpenUtau.Cli" ustx $N.json --out $N.ustx > $N.u.json &&
"$OU/OpenUtau.Cli" render $N.ustx --singer "$OU/Singers/Chiaki" --load-pitch untuned --steps 20 --steps-variance 40 --steps-pitch 10 --seed 1 --out $N.wav > $N.r.json
grep -o '"ok":[a-z]*' $N.r.json | head -1
