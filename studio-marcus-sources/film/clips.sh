cd "$(dirname "$0")/.."
node video/ecran.js lenz 8.0-10.4 12.4-14.4 & node video/ecran.js becker 18.8-22 23-25.4 & node video/ecran.js minett 10.5-13.6 22-24.6 & wait
node video/ecran.js vinyl 20.2-28 & node video/ecran.js forno 19.8-26 & node video/ecran.js thill 21.8-24.6 26.6-29 & wait
