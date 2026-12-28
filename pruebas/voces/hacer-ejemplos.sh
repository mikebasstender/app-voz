#!/bin/bash
# OU=<carpeta de OpenUtau-Chiaki> TRABAJO=<carpeta temporal> [SEMILLA=3] [PEXP=35] bash hacer-ejemplos.sh [ids]
# Graba con CHiAKi las tres voces de los ejemplos a la vez, mide su afinación y las deja en audio/ejemplo/.
# PEXP es cuánto se desvía la voz de la nota escrita: con 50 llegaba tarde a algunas y las voces no iban juntas.
A=$(cd "$(dirname "$0")" && pwd); export OU; cd "$TRABAJO" || exit 1
for v in p o tu; do ( node "$A/partitura-ejemplos.js" $v $1 && "$OU/OpenUtau.Cli" ustx ej-$v.json --out ej-$v.ustx > ej-$v.u.json &&
"$OU/OpenUtau.Cli" render ej-$v.ustx --singer "$OU/Singers/Chiaki" --load-pitch untuned --steps 20 --steps-variance 40 --steps-pitch 10 --seed ${SEMILLA:-3} --out ej-$v.wav > ej-$v.r.json; grep -q '"ok":true' ej-$v.r.json || echo "falló $v" ) & done; wait
node "$A/medir.js" ej-p ej-o ej-tu; python3 "$A/cortar-ejemplos.py"
