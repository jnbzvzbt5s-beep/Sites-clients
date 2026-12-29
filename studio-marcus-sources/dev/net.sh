# photographie en pleine définition : bash dev/net.sh "id niv page appareil sortie" …  (trois à la fois)
cd /home/user/sm
n=0
for l in "$@"; do
  set -- $l
  NET=6000 timeout 110 node dev/vue.js "$1" "$2" "$3" "$4" "cap/$5.png" 1800 &
  n=$((n+1)); [ $((n%3)) = 0 ] && wait
done
wait
