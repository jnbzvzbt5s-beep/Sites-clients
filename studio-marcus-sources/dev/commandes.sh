# les six boutiques reçoivent une commande, en parallèle ; images dans cap/r-*.png
cd /home/user/sm
node dev/commande.js lenz ipad cap/r-lenz.png 4200 oui &
node dev/commande.js becker ipad cap/r-becker.png 4200 &
node dev/commande.js minett tel cap/r-minett.png 4200 &
node dev/commande.js vinyl ordi cap/r-vinyl.png 4200 &
node dev/commande.js forno ipad cap/r-forno.png 4200 oui &
node dev/commande.js thill tel cap/r-thill.png 4200 oui &
wait
