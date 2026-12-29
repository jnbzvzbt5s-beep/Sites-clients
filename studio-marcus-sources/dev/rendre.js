/* node dev/rendre.js fichier.html|svg sortie.png largeur hauteur [dpr] : photographie un fichier local */
const {chromium}=require('playwright');const [,,f,o,w,h,d='1']=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+d});await p.goto('file://'+require('path').resolve(f));await p.waitForTimeout(300);await p.screenshot({path:o});await b.close()})();
