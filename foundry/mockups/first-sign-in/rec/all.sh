#!/bin/sh
# Every scene in both looks (about five minutes): sh all.sh [scratch folder]
T=${1:-/tmp}; cd "$(dirname "$0")"
A="damage conditions ap movement reactions timer boons hands turn states zones escalation floats:slash floats:plain floats:off areafx:normal areafx:subtle areafx:static areafx:off level:full level:partial level:none levelbig:full levelbig:partial levelbig:none rollanim skip callouts discs order:strip order:tab card:on"
J=""; for s in $A; do case $s in *:*) J="$J $s";; *) J="$J $s:on $s:off";; esac; done
for l in ${LOOKS:-modern classic}; do node record.mjs --look $l --frames --tmp "$T" $J; done
node stills.mjs
