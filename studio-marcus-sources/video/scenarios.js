/* Six boutiques, six scénarios. Toutes les durées sont en temps de musique (R.b) ou en mesures (R.mesure). */
window.SCENARIOS={
lenz:{nom:'Chocolaterie Lenz',sous:'Une boutique, trois sites possibles',bpm:132,mesure:3,
  css:{fond:'#2A150B',halo:'rgba(255,170,90,.42)',barre:'#1B0F0A','barre-encre':'#F6E7CF',accent:'#F0C36A','accent-clair':'#F3CB7B',nom:'#F0CB80',police:"300 47px/1.1 'Fraunces'",espace:'-.025em'},
  joue:async function(R){
    await R.mesure(2,900);
    R.dit('Une page soignée','Vos produits, vos horaires, votre adresse');R.cam(1.25,null,3);
    await R.b(1);await R.defile(.58,5);await R.defile(0,2);
    await R.monte(2);
    R.dit('Le bonbon s\'ouvre','Vos créations prennent vie sous le doigt');R.son('ouvreBonbon');R.cam(1.28,null,3);await R.b(5);
    await R.touche('[data-l-place]',{pointe:1,dy:-60,son:'fermeBonbon'});await R.b(2);await R.touche('[data-l-place]',{pointe:1,dy:-20,son:'ouvreBonbon'});await R.b(3);
    await R.touche('[data-pg-btn="collection"]',{son:'page'});R.dit('Chaque produit a sa fiche','Goût, ingrédients, allergènes');await R.attends(420);R.cam(1,null,2);await R.haut('[data-l-vedette]',-66,2);
    await R.touche('[data-bb="1"]',{son:'craque',fixe:1});await R.b(3);await R.touche('[data-bb="2"]',{son:'craque',fixe:1});await R.b(3);
    await R.monte(3);
    await R.touche('[data-pg-btn="coffret"]',{son:'page',mini:500});R.dit('Le client compose sa boîte','Bonbon par bonbon, ruban compris');await R.attends(420);await R.haut('[data-boite]',12,2);
    var l=[1,3,4,6,7];for(var i=0;i<l.length;i++)await R.touche('[data-pal="'+l[i]+'"]',{son:'pose',p:{i:i},vif:380,fixe:1});
    await R.touche('[data-cof-surprise]',{son:'pluie',mini:380,fixe:1});await R.b(3);
    await R.touche('[data-ruban-btn="framboise"]',{son:'ruban'});await R.b(1);
    R.dit('Il choisit son jour','Vous n\'avez pas décroché le téléphone');R.cam(1.2,null,2);
    await R.touche('.l-coffret [data-ag-jour="2"]');await R.touche('.l-coffret [data-ag-heure="14:00"]:not([disabled]),.l-coffret [data-ag-heure]:not([disabled])',{mini:420});
    await R.touche('[data-cof-ok]',{son:'valide'});await R.b(2);
    R.dit('Vous recevez la commande','Complète. Vous répondez d\'un doigt');await R.commande();await R.b(2);await R.repond();await R.b(3);
    await R.fin();
  }},
becker:{nom:'Cave Becker',sous:'Un domaine, trois sites possibles',bpm:96,mesure:4,
  css:{fond:'#2C1122',halo:'rgba(255,170,110,.35)',barre:'#2A1420','barre-encre':'#FBE9D6',accent:'#F5B98A','accent-clair':'#F7C08F',nom:'#FAC79A',police:"400 58px/1.04 'Instrument Serif'",espace:'-.01em'},
  joue:async function(R){
    await R.mesure(1,900);
    R.dit('Une page qui vous ressemble','Vos vins, votre histoire, votre adresse');R.cam(1.2,null,2);
    await R.b(.5);await R.defile(.62,4);await R.defile(0,1.5);
    await R.monte(2);
    R.dit('La vallée vit','Les saisons et les heures changent');R.cam(1.3,null,2);await R.haut('[data-b-heure]',430,2,1);
    await R.touche('[data-saison="automne"]',{son:'vent',fixe:1});await R.b(1);await R.touche('[data-saison="hiver"]',{son:'neige',fixe:1});await R.b(1);await R.touche('[data-saison="printemps"]',{son:'oiseaux',fixe:1});
    await R.regle('[data-b-heure]',2,3,2,{son:'nuit'});await R.b(.5);await R.regle('[data-b-heure]',3,1,2,{son:'jour'});await R.b(.5);
    await R.touche('[data-pg-btn="vins"]',{son:'page'});R.dit('Chaque vin est servi','Arômes, garde et température');await R.attends(400);await R.haut('[data-b-bout]',10,1,1);R.son('verse',{d:1500});await R.b(3);
    await R.touche('[data-vin-btn="cremant"]',{son:'bouchon'});R.haut('[data-b-bout]',10,1.4);await R.b(1);R.SM.mq.becker.verser();R.son('verse',{d:1500,bulles:1});await R.b(2);
    await R.monte(3);
    await R.touche('[data-pg-btn="caisse"]',{son:'page',mini:500});R.dit('Le client remplit sa caisse','La remise se calcule toute seule');R.cam(1.08,null,2);await R.attends(420);await R.haut('[data-bois]',10,1);
    var v=['riesling','riesling','cremant','cremant','pinotgris','pinotnoir'];for(var i=0;i<6;i++)await R.touche('.b-caisse [data-plus="'+v[i]+'"]',{son:'bouteille',p:{i:i},vif:300,g:.5,mini:240,fixe:1});
    await R.b(1.5);R.dit('Il choisit son jour','Retrait au caveau ou livraison');R.cam(1.2,null,2);
    await R.touche('.b-caisse [data-ag-jour="1"]');await R.touche('.b-caisse [data-ag-heure]:not([disabled])',{mini:420});await R.touche('.b-caisse [data-c-ok]',{son:'cloue'});await R.b(2);
    R.dit('Vous recevez la commande','Complète. Vous répondez d\'un doigt');await R.commande();await R.b(1);await R.repond();await R.b(2);
    await R.fin();
  }},
minett:{nom:'Brasserie Minett',sous:'Une brasserie, trois sites possibles',bpm:108,mesure:4,
  css:{fond:'#1D1512',halo:'rgba(255,130,50,.34)',barre:'#1A1614','barre-encre':'#F7E8D2',accent:'#F0A24C','accent-clair':'#F5B062',nom:'#F2A266',police:"900 45px/1.1 'Fraunces'",espace:'-.02em'},
  joue:async function(R){
    await R.mesure(1,900);
    R.dit('Une page franche','Vos bières, votre lieu, vos horaires');R.cam(1.2,null,2);
    await R.b(.5);await R.defile(.78,4);await R.defile(0,1.5);
    await R.monte(2);
    R.dit('La bière coule','Le client choisit, le verre se remplit');R.son('tire',{d:1700,k:'ambree'});R.cam(1.3,null,3);await R.b(5);
    await R.touche('[data-biere-btn="stout"]',{son:'tire',p:{d:1700,k:'stout'}});await R.defile(0,1.2);await R.b(4);
    R.dit('Et elle ballotte','Le verre penche sous le doigt');
    var g=R.centre(R.el('[data-m-verre]'));await R.trace('[data-m-verre]',function(u){return {x:195+96*Math.sin(u*Math.PI*4),y:g.y+20}},4,{son:'ballotte'});await R.b(1);
    await R.monte(3);
    await R.touche('[data-onglet="reserver"]',{son:'page',mini:500});R.dit('Le client réserve sa table','Sur le plan de votre salle');R.cam(1.2,null,2);await R.attends(400);await R.b(1);
    await R.touche('[data-page="reserver"] [data-ag-jour="2"]');await R.touche('[data-page="reserver"] [data-ag-heure="20:00"]',{mini:420});await R.haut('.m-plan',70,1.5);
    await R.touche('.m-table[data-etat="libre"]:nth-child(n+3)',{son:'chaise',fixe:1});await R.b(2);
    R.dit('Il choisit sa planche','Quatre bières, servies à l\'arrivée');await R.haut('[data-m-planche]',24,1.5);
    await R.touche('[data-pl="rhubarbe"]',{son:'verreplein',p:{i:0},fixe:1});await R.touche('[data-pl="blanche"]',{son:'verreplein',p:{i:1},mini:420,fixe:1});await R.b(1);
    await R.touche('[data-m-ok]',{son:'trinque'});await R.b(2);
    R.dit('Vous recevez la réservation','Complète. Vous répondez d\'un doigt');await R.commande();await R.b(1);await R.repond();await R.b(2);
    await R.fin();
  }},
vinyl:{nom:'VINYL GALERIE',sous:'Un disquaire, trois sites possibles',bpm:126,mesure:4,
  css:{fond:'#1B1018',halo:'rgba(255,79,139,.34)',barre:'#121011','barre-encre':'#FBEFE4',accent:'#FF7BA6','accent-clair':'#FF8DB2',nom:'#FF8DB2',police:"700 54px/1.06 'Instrument Sans'",chasse:'75%',espace:'.01em'},
  avant:async function(R){
    /* la platine du site, avec une horloge de tournage : la position du diamant est notée à chaque image */
    var S=R.SM.son,sr=32000,FB=33.333/60*2*Math.PI,e={p:0,r:0,c:0,k:.0006,n:0,N:1},ds=await (await fetch('/son/bandes.json')).json(),av=0;R.platine=[];
    S.jouer=function(n,v){e.n=n;e.p=0;e.r=0;e.c=v||1;e.k=.00022;e.N=ds[n].n;S.actif=true;S.piste=n;R.son('diamant',{piste:n});return Promise.resolve()};
    S.vitesse=function(v,k){if(S.actif){e.c=v;e.k=k||.0006}};S.arreter=function(vite){if(!S.actif)return;S.actif=false;e.c=0;e.k=vite?.004:.00012};S.volume=function(){};
    S.position=function(){return e.p/e.N};S.angle=function(){return e.p/sr*FB};S.allure=function(){return Math.abs(e.r)>.01?e.r:0};
    S.spectre=function(d){var l=ds[e.n].b,f=l[Math.floor(((e.p%e.N)+e.N)%e.N/sr*30)%l.length],i;for(i=0;i<32;i++)d[i]+=(f[i]/99*Math.min(1,Math.abs(e.r)*1.2)-d[i])*.45;return true};
    S.etat=function(){return {p:e.p,r:e.r,actif:S.actif}};
    (function f(){var t=performance.now(),dt=av?t-av:0,m=dt*sr/1000,q=Math.pow(1-e.k,m),r0=e.r;av=t;e.r=e.c+(r0-e.c)*q;e.p+=(r0+e.r)/2*m;if(S.actif||Math.abs(e.r)>.004)R.platine.push([Math.round(R.maint()*100)/100,e.n,Math.round(e.p),+e.r.toFixed(4)]);if(!R.fini)requestAnimationFrame(f)})();
  },
  joue:async function(R){
    await R.mesure(1,900);
    R.dit('Une page qui a du style','Vos bacs, vos concerts, votre adresse');R.cam(1.22,null,3);
    await R.b(1);await R.defile(.6,6);await R.defile(0,2);
    await R.monte(2);
    R.dit('Vos bacs se fouillent','Un doigt retourne la pochette');R.cam(1.22,null,3);await R.b(3);
    await R.touche('[data-onglet="bacs"]',{son:'page'});await R.b(2);
    await R.touche('[data-genre="jazz"]',{son:'pochettes'});await R.b(2);await R.touche('[data-genre="tous"]',{son:'pochettes'});await R.b(1);
    await R.touche('.v-poch:nth-child(1) .v-carte',{son:'retourne'});await R.b(1);await R.touche('.v-poch:nth-child(2) .v-carte',{son:'retourne'});await R.b(3);
    await R.monte(3);
    await R.touche('[data-onglet="platine"]',{son:'page',mini:500});R.dit('Et là, on l\'entend','La musique sort vraiment du site');R.cam(1.3,null,3);await R.b(1);
    await R.touche('[data-lecture]',{son:'bras',mini:600,fais:function(){R.SM.mq.vinyl.lecture(true,true)}});R.defile(0,2,1);await R.b(9);
    R.dit('Le doigt freine le disque','Le son suit le geste');
    var so=R.el('[data-v-socle]').getBoundingClientRect(),cx=so.left+so.width*.4167,cy=so.top+so.height*.4712+44,ry=so.width*.27;
    await R.trace('[data-v-socle]',function(u){var l=[0,.95,.1,1.05,.2,1.15,.15,1.6],x=Math.min(6.999,u*7),i=Math.floor(x),k=x-i,a=-.5+l[i]+(l[i+1]-l[i])*(k*k*(3-2*k));return {x:cx+Math.cos(a)*ry,y:cy+Math.sin(a)*ry}},7);
    await R.b(7);
    await R.touche('[data-onglet="bacs"]',{son:'page'});R.dit('Il met un disque de côté','Et passe le prendre quand il veut');R.cam(1.2,null,2);await R.b(1);
    await R.touche('.v-poch:nth-child(1) .v-carte',{son:'retourne'});await R.b(1);await R.touche('.v-poch:nth-child(1) [data-cote]',{son:'pose',p:{i:1}});await R.b(1);
    await R.touche('[data-panier] [data-ag-jour="1"]');await R.touche('[data-panier] [data-ag-heure="17:00"]',{mini:420});await R.touche('[data-pan-ok]',{son:'valide'});await R.b(2);
    R.dit('Vous recevez la demande','Complète. Vous répondez d\'un doigt');await R.commande();await R.b(1);await R.repond();await R.b(2);
    await R.fin();
  }},
forno:{nom:'Forno Nero',sous:'Une pizzeria, trois sites possibles',bpm:138,mesure:4,
  css:{fond:'#24110A',halo:'rgba(255,120,40,.4)',barre:'#1C1917','barre-encre':'#FBEBD8',accent:'#FF9A57','accent-clair':'#FFA96D',nom:'#FFA768',police:"800 50px/1.1 'Fraunces'",espace:'-.02em'},
  joue:async function(R){
    await R.mesure(1,1100);
    R.dit('Une page qui donne faim','Votre four, votre carte, vos horaires');R.son('feu');R.cam(1.2,null,3);
    await R.b(1);await R.defile(.5,6);await R.defile(0,2);
    await R.monte(2);
    R.dit('Les pizzas se garnissent','La carte passe au four sous vos yeux');R.cam(1.04,null,3);await R.touche('[data-pg-btn="carte"]',{son:'page',mini:420});await R.b(3);
    await R.touche('[data-vedette="diavola"]',{son:'garnit',fixe:1});await R.attends(1300);R.son('four',{d:1500});await R.attends(1500);R.son('cuit');await R.b(2);
    await R.touche('[data-langue="de"]',{son:'tic'});R.dit('Le site parle allemand','Vos clients aussi');await R.b(5);await R.touche('[data-langue="fr"]',{son:'tic'});
    await R.monte(3);
    await R.touche('[data-pg-btn="composer"]',{son:'page',mini:500});R.dit('Le client compose sa pizza','Le prix suit, ingrédient par ingrédient');await R.attends(430);await R.defile(292,2);
    var l=['mozza','champi','olives','jambon','oignons'];for(var i=0;i<l.length;i++)await R.touche('[data-ing-btn="'+l[i]+'"]',{son:'ingredient',p:{i:i},vif:360,fixe:1});await R.b(1);
    await R.touche('[data-enfourner]',{son:'four',p:{d:3000}});R.cam(1.25,null,3);R.haut('[data-plan]',30,3,1);await R.attends(3050);R.son('cuit');await R.b(2);
    R.dit('Il choisit la livraison','Et son heure');await R.touche('[data-mode-btn="livraison"]',{son:'tic'});await R.touche('[data-creneau]',{son:'tic',mini:420});
    await R.touche('[data-commander]',{son:'valide'});await R.b(2);
    R.dit('Vous recevez la commande','Complète. Vous répondez d\'un doigt');await R.commande();await R.b(1);await R.repond();await R.b(2);
    R.SM.fermerRecu();R.range();R.dit('Et il suit son livreur','Jusqu\'à sa porte');R.son('scooter',{d:4200});R.haut('[data-suivi]',10,2,1);await R.b(8);
    await R.fin();
  }},
thill:{nom:'Maison Thill',sous:'Une bijouterie, trois sites possibles',bpm:84,mesure:4,
  css:{fond:'#EDE1CC',halo:'rgba(255,255,255,.75)',barre:'#F7F3EC','barre-encre':'#3A2A1C',encre:'#33241A',accent:'#B9793F','accent-clair':'#F0C795',nom:'#8A5530',police:"300 52px/1.1 'Fraunces'",espace:'-.025em'},
  joue:async function(R){
    await R.mesure(1,900);
    R.dit('Une page élégante','Vos créations, votre savoir-faire');R.cam(1.2,null,2);
    await R.b(.5);await R.defile(.55,4);await R.defile(0,1.5);
    await R.monte(2);
    R.dit('La lumière suit le doigt','Chaque facette s\'allume');await R.cam(1.12,null,1.5);
    var z=R.el('[data-scene-bague]').getBoundingClientRect(),cx=z.left+z.width/2,cy=z.top+z.height*.42+44;
    await R.trace('[data-scene-bague]',function(u){var a=-2.6+u*6.6;return {x:cx+Math.cos(a)*118,y:cy+Math.sin(a)*78}},3,{son:'facettes'});
    await R.touche('[data-lum="soir"]',{son:'soir',fixe:1});R.dit('À la bougie aussi','La bague telle qu\'il l\'offrira');await R.b(2);
    await R.touche('[data-pg-btn="creations"]',{son:'page',mini:500});R.dit('Chaque pièce s\'approche','Matière, pierre et prix');R.cam(1,null,1);await R.attends(430);await R.haut('[data-scene-bague]',0,1);await R.touche('[data-lum="jour"]',{son:'jour',fixe:1});await R.touche('[data-c="2"]',{son:'gemme',p:{i:1},fixe:1});await R.b(1);
    await R.monte(3);
    R.dit('Le client dessine sa bague','Le prix suit chaque choix');await R.touche('[data-pg-btn="maison"]',{son:'page'});await R.attends(430);await R.haut('[data-scene-bague]',0,1);
    await R.touche('[data-metal-btn="jaune"]',{son:'metal',p:{i:0},fixe:1});await R.touche('[data-pierre-btn="rubis"]',{son:'gemme',p:{i:0},fixe:1});await R.touche('[data-coupe="princesse"]',{son:'gemme',p:{i:2},fixe:1});await R.b(1);
    R.dit('Il y grave ses mots','Ils s\'écrivent dans l\'or');R.cam(1.12,null,2);await R.touche('[data-gravure]',{fais:function(){}});await R.ecrit('[data-gravure]','Pour toujours',80);R.son('grave');R.range();await R.haut('[data-scene-bague]',30,1);await R.b(2.5);
    await R.touche('[data-pg-btn="venir"]',{son:'page'});R.dit('Il prend rendez-vous','Le jour et l\'heure qui lui vont');R.cam(1.2,null,2);await R.attends(430);await R.touche('[data-jour="2"]',{g:.5});await R.touche('[data-heure]:not([disabled])',{mini:420,g:.5});await R.touche('[data-confirmer]',{son:'valide'});await R.b(1);
    R.dit('Vous recevez la demande','Avec la bague. Vous répondez d\'un doigt');await R.commande();await R.b(1);await R.repond();await R.b(1);
    await R.fin();
  }}
};
