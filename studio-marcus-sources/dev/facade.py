# Dessine la façade des quatre étapes d'un seul tenant, dans dev/chantier.brut.html. src/chantier.html en est tiré à la main : décor fixe d'un côté, ce qui bouge de l'autre
import os; C=os.path.join(os.path.dirname(os.path.abspath(__file__)),'chantier.brut.html')
def r(x,y,w,h,f,rx=0,extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"'+(f' rx="{rx}"' if rx else '')+extra+'/>'
o=[]
A=o.append
A('<svg class="ch-svg" viewBox="0 0 560 620" aria-hidden="true" focusable="false">')
A('''<defs>
<linearGradient id="ch-mur" x2="0" y2="1"><stop stop-color="#4A3C30"/><stop offset="1" stop-color="#372C23"/></linearGradient>
<linearGradient id="ch-int" x2="0" y2="1"><stop stop-color="#FFD58C"/><stop offset=".55" stop-color="#F0A344"/><stop offset="1" stop-color="#B5652B"/></linearGradient>
<linearGradient id="ch-sol" x2="0" y2="1"><stop stop-color="#2B231C"/><stop offset="1" stop-color="#2B231C" stop-opacity="0"/></linearGradient>
<linearGradient id="ch-flaque" x2="0" y2="1"><stop stop-color="#FFC66E" stop-opacity=".62"/><stop offset="1" stop-color="#F0A344" stop-opacity="0"/></linearGradient>
<linearGradient id="ch-fer" x2="0" y2="1"><stop stop-color="#6A5E52"/><stop offset=".5" stop-color="#4C433A"/><stop offset="1" stop-color="#3A332C"/></linearGradient>
<pattern id="ch-lames" width="20" height="13" patternUnits="userSpaceOnUse"><rect width="20" height="13" fill="url(#ch-fer)"/><rect width="20" height="1.6" fill="#837565"/></pattern>
<radialGradient id="ch-lueur"><stop stop-color="#FFC978" stop-opacity=".55"/><stop offset="1" stop-color="#F0A344" stop-opacity="0"/></radialGradient>
<clipPath id="ch-baie"><rect x="92" y="244" width="376" height="256"/></clipPath>
<filter id="ch-flou" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
<g id="ch-corps"><path d="M-21-76h17l2 76h-16zM4-76h17L18 0H2z" fill="#221A14"/><path d="M-27-136q27-16 54 0l5 66q-32 9-64 0z"/><circle cy="-166" r="17" fill="#D9A27C"/></g>
</defs>''')
# sol
A(r(20,498,520,9,'#6B5B4B',2)); A(r(20,507,520,113,'url(#ch-sol)'))
A('<path class="ch-pavés" d="M40 530h480M20 556h520M90 507l-14 23M190 507l-8 23M290 507v23M390 507l8 23M490 507l14 23M130 530l-14 26M250 530l-4 26M350 530l6 26M460 530l16 26" stroke="#15110D" stroke-width="2" opacity=".5" fill="none"/>'.replace('pavés','paves'))
# mur et étage
A(r(40,34,480,466,'url(#ch-mur)',4)); A(r(28,22,504,20,'#6B5846',3)); A(r(40,42,480,6,'#231B14',0,' opacity=".45"'))
A(r(40,168,480,9,'#6B5846')); A(r(40,177,480,5,'#231B14',0,' opacity=".4"'))
A('<path d="M56 60h26M470 74h30M60 122h20M214 60h18M352 140h22M486 150h22M198 150h20" stroke="#5D4C3D" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
for i,x in enumerate((92,240,388)):
    A(r(x-24,62,22,92,'#6F7B5C',2)); A(r(x+82,62,22,92,'#6F7B5C',2))
    A(f'<path d="M{x-20} 72h14M{x-20} 82h14M{x-20} 92h14M{x-20} 102h14M{x-20} 112h14M{x-20} 122h14M{x-20} 132h14M{x-20} 142h14M{x+86} 72h14M{x+86} 82h14M{x+86} 92h14M{x+86} 102h14M{x+86} 112h14M{x+86} 122h14M{x+86} 132h14M{x+86} 142h14" stroke="#4F593F" stroke-width="3"/>')
    A(r(x-2,60,84,96,'#8A7560',2)); A(r(x+4,66,72,84,'#1B1510'))
    A(f'<rect class="ch-etage" style="--k:{i}" x="{x+4}" y="66" width="72" height="84" fill="url(#ch-int)"/>')
    if i==1: A('<path d="M250 150q8-44 30-44t30 44z" fill="#5A3318" opacity=".55"/>')
    A(f'<path d="M{x+40} 66v84M{x+4} 104h72" stroke="#8A7560" stroke-width="4"/>'); A(r(x-8,154,96,8,'#6B5846',2))
# le chat à la fenêtre
A('<g class="ch-chat"><path d="M414 154q-2-26 12-30l-2-11 7 6h8l7-6-1 12q12 6 10 29z" fill="#15110D"/><path class="ch-queue" d="M452 152q18 0 15-17" fill="none" stroke="#15110D" stroke-width="5" stroke-linecap="round"/><path d="M429 124h1M438 124h1" stroke="#F0A344" stroke-width="3" stroke-linecap="round"/></g>')
# devanture : intérieur
A(r(56,184,448,316,'#2A3324',3)); A(r(56,184,24,316,'#36422D',2)); A(r(480,184,24,316,'#36422D',2))
A(r(62,250,12,234,'#2A3324',2)); A(r(486,250,12,234,'#2A3324',2))
A('<g clip-path="url(#ch-baie)">'); A(r(92,244,376,256,'#2E1D12'))
A('<g class="ch-dedans">'); A(r(98,250,252,190,'url(#ch-int)')); A(r(372,258,88,242,'url(#ch-int)'))
A(r(98,326,252,6,'#7A4320')); A(r(98,388,252,6,'#7A4320')); 
A('<path d="M160 250v26M224 250v18M288 250v26" stroke="#5A3318" stroke-width="2.5"/><path d="M148 290q12-20 24 0zM212 282q12-20 24 0zM276 290q12-20 24 0z" fill="#5A3318"/><path d="M152 291h16M216 283h16M280 291h16" stroke="#FFF3D6" stroke-width="5" stroke-linecap="round"/></g>')
# marchandises
g=[]
g.append(r(110,302,18,24,'#C8604E',3)+r(132,296,18,30,'#F3ECE1',3)+r(154,304,22,22,'#8A9A7B',3)+'<circle cx="200" cy="315" r="11" fill="#C8604E"/><circle cx="222" cy="315" r="11" fill="#E9B36A"/><circle cx="211" cy="300" r="11" fill="#A07C8C"/>'+r(250,298,16,28,'#7A2E22',3)+r(270,306,30,20,'#F3ECE1',2)+r(306,296,14,30,'#8A9A7B',5)+r(324,300,14,26,'#C8604E',5))
g.append(r(108,362,40,26,'#A07C8C',3)+'<path d="M108 372h40M128 362v26" stroke="#F3ECE1" stroke-width="3"/>'+'<path d="M160 388q-2-22 14-22t14 22z" fill="#E9B36A"/><path d="M194 388q-2-22 14-22t14 22z" fill="#D98F45"/>'+r(238,356,22,32,'#F3ECE1',4)+r(243,364,12,12,'#C8604E',2)+r(268,366,34,22,'#7A2E22',3)+'<path d="M322 388v-14" stroke="#56683F" stroke-width="4"/><circle cx="322" cy="364" r="13" fill="#7C9360"/>')
g.append('<path d="M118 440l5-24h30l5 24z" fill="#8A5A34"/><circle cx="128" cy="412" r="9" fill="#C8604E"/><circle cx="142" cy="409" r="10" fill="#F3C98B"/><circle cx="152" cy="415" r="7" fill="#A07C8C"/>'+r(178,404,58,36,'#F3ECE1',4)+'<path d="M178 418h58M207 404v36" stroke="#C8604E" stroke-width="5"/><path d="M196 404q11-16 11 0q0-16 11 0" fill="none" stroke="#C8604E" stroke-width="4"/>'+'<path d="M262 440l4-20h26l4 20z" fill="#5C6B45"/><path d="M279 420q-22-14-10-26 10 4 10 26zq22-14 10-26-10 4-10 26zv-34" fill="#7C9360" stroke="#7C9360" stroke-width="2"/>'+r(312,398,24,42,'#C8604E',4)+r(316,408,16,12,'#F3ECE1',2))
for i,x in enumerate(g): A(f'<g class="ch-rayon" style="--k:{i}">{x}</g>')
A('<rect class="ch-ombre" x="92" y="244" width="376" height="256" fill="#0E0A07"/>')
A('<path d="M98 250l60 0-86 190h-0zM210 250h34l-92 190h-34z" fill="#FFF3D6" opacity=".07"/>')
# cadres
A('<path d="M95 247h258v196H95zM224 247v196" fill="none" stroke="#7D8B66" stroke-width="7"/>'); A(r(92,443,264,57,'#4C5A3E')); A(r(104,452,112,38,'#5C6B4B',3)); A(r(232,452,112,38,'#5C6B4B',3)); A(r(356,244,12,256,'#36422D'))
A('<g class="ch-porte"><path d="M371 247h90v253h-90z" fill="none" stroke="#7D8B66" stroke-width="8"/><path d="M371 430h90v70h-90z" fill="#4C5A3E"/><path d="M371 430h90" stroke="#7D8B66" stroke-width="6"/><path d="M380 372v34" stroke="#F0C27A" stroke-width="5" stroke-linecap="round"/><g class="ch-ouvert"><path d="M402 300l16-14 16 14" fill="none" stroke="#F3ECE1" stroke-width="2"/><rect x="390" y="300" width="56" height="24" rx="3" fill="#F3ECE1"/><text x="418" y="317" text-anchor="middle" font-size="14" font-weight="700" fill="#8E2F22" font-family="Instrument Sans,sans-serif">Ouvert</text></g></g>')
A('<g class="ch-rideau"><rect x="92" y="244" width="376" height="256" fill="url(#ch-lames)"/><rect x="92" y="488" width="376" height="12" fill="#2A241E"/><rect x="262" y="478" width="36" height="8" rx="4" fill="#1B1510"/></g></g>')
# bandeau
A(r(76,186,408,52,'#1F261A',4)); A('<rect class="ch-bandeau" x="82" y="192" width="396" height="40" rx="3" fill="#7A2E22"/>'); A('<path class="ch-usure" d="M110 206h38M176 218h22M360 208h56M432 220h20" stroke="#3A4630" stroke-width="4" stroke-linecap="round"/>')
A('<g class="ch-nom" font-family="Instrument Serif,serif" text-anchor="middle"><text class="ch-t ch-t--halo" x="280" y="223" filter="url(#ch-flou)" data-ch-nom>Votre commerce</text><text class="ch-t ch-t--craie" x="280" y="223" data-ch-nom>Votre commerce</text><text class="ch-t ch-t--peint" x="280" y="223" data-ch-nom>Votre commerce</text></g>')
# store
n=12; w=400/n; a='<g class="ch-store">'
for i in range(n):
    x0=80+i*w; xt=92+i*(376/n)
    c='#C8604E' if i%2==0 else '#F3E3CC'
    a+=f'<path d="M{xt:.1f} 240h{376/n:.1f}L{x0+w:.1f} 292q0 14-{w/2:.1f} 14t-{w/2:.1f}-14z" fill="{c}"/>'
A(a+'<path d="M92 240h376L480 292H80z" fill="#1B0F08" opacity=".12"/></g>')
# lumière au sol
A('<g class="ch-lumiere"><path d="M98 507h252l44 113H20z" fill="url(#ch-flaque)"/><path d="M372 507h92l58 113H372z" fill="url(#ch-flaque)"/><ellipse cx="280" cy="214" rx="260" ry="70" fill="url(#ch-lueur)"/></g>')
# 2 : tracé à la craie
c=['M80 292'+'q8.3 14 16.7 14t16.6-14'*12+'L468 240H92L80 292','M100 318h246v120H100z','M223 318v120','M374 318h84v178h-84z','M388 396v22','M108 366h110M230 366h110','M124 366l5-22h22l5 22M170 366v-26h26v26M244 366q0-26 20-26t20 26M302 366v-30h22v30','M100 456h246v40H100z']
A('<g class="ch-craie">'+''.join(f'<path pathLength="1" style="--k:{i}" d="{d}"/>' for i,d in enumerate(c))+'<path class="ch-cote" pathLength="1" style="--k:8" d="M80 184v-14M480 184v-14M80 176h400M80 176l10-5M80 176l10 5M480 176l-10-5M480 176l-10 5"/></g>')
A('<g class="ch-crayon"><path d="M0 0l7-20 9 5zM7-20l34-62q9 1 11 7L16-15z" fill="#F0A344"/><path d="M0 0l3-9 4 2z" fill="#15110D"/><path d="M41-82l4-8q9 1 11 7l-4 8z" fill="#C8604E"/></g>')
# 1 : deux personnes parlent
A('<g class="ch-duo"><g transform="translate(196 536)"><g class="ch-perso" style="--k:0"><use href="#ch-corps" fill="#B8835F"/><path d="M-17-170q1-16 17-16 17 0 17 17-9-9-20-7-8 0-14 6z" fill="#3A2417"/><path class="ch-bras" d="M22-130l26 26 20-22" fill="none" stroke="#B8835F" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g></g><g transform="translate(364 536)"><g class="ch-perso" style="--k:1"><use href="#ch-corps" fill="#F3ECE1"/><path d="M-20-134q20 14 40 0l5 64q-25 8-50 0z" fill="#8E2F22"/><path d="M-18-170q-2-18 18-18t18 18q-6-10-18-10t-18 10z" fill="#6B5846"/><path d="M-22-130l-16 34 20 10" fill="none" stroke="#F3ECE1" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g></g>'
  '<g class="ch-bulle" style="--k:0"><path d="M112 268h124q12 0 12 12v36q0 12-12 12h-34l-12 16-4-16h-74q-12 0-12-12v-36q0-12 12-12z" fill="#F3ECE1"/><circle cx="146" cy="298" r="6" fill="#8E2F22"/><circle cx="174" cy="298" r="6" fill="#8E2F22"/><circle cx="202" cy="298" r="6" fill="#8E2F22"/></g>'
  '<g class="ch-bulle" style="--k:1"><path d="M318 252h124q12 0 12 12v44q0 12-12 12h-66l-4 16-12-16h-42q-12 0-12-12v-44q0-12 12-12z" fill="#F0A344"/><path d="M348 288v18h64v-18M342 288l6-20h64l6 20q-6 8-12 0-7 8-13 0-7 8-13 0-6 8-12 0-7 8-13 0-6 8-13 0zM384 306v-10h12v10" fill="none" stroke="#2A1A0C" stroke-width="3.5" stroke-linejoin="round"/></g></g>')
# 3 : échafaudage
e='<g class="ch-echaf"><path d="M58 118v384M284 118v66M284 306v196M506 118v384" stroke="#C9A26B" stroke-width="7" stroke-linecap="round"/><path d="M58 366l100-60M410 306l96 60M58 118h448" stroke="#C9A26B" stroke-width="3" opacity=".55"/>'
e+=r(46,362,472,11,'#8A5A34',2)+r(46,373,472,4,'#5A3318')
e+='<path d="M440 502L418 372M466 502l-20-130M437 484h26M434 464h26M431 444h26M428 424h26M425 404h26M422 384h26" stroke="#E9C48B" stroke-width="5" stroke-linecap="round"/>'
e+='<g transform="translate(112 362)"><use href="#ch-corps" fill="#E39B2D"/><path d="M-19-170h40q-2-18-19-18t-21 18z" fill="#F3ECE1"/><path d="M-22-130l-14 40" stroke="#E39B2D" stroke-width="12" stroke-linecap="round"/><g class="ch-pinceau"><path d="M20-130l34-14" stroke="#E39B2D" stroke-width="12" stroke-linecap="round"/><circle cx="58" cy="-145" r="7" fill="#D9A27C"/><path d="M60-148l16-12" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/><path d="M73-164l10 8 4-12z" fill="#C8604E"/></g></g>'
e+=r(166,338,24,24,'#C8604E',3)+'<path d="M166 340q12-22 24 0" fill="none" stroke="#F3ECE1" stroke-width="2"/>'
e+='</g>'
A(e)
# 4 : les clients entrent
A('<g class="ch-clients"><g class="ch-client" style="--k:0"><use href="#ch-corps" fill="#C8604E"/><path d="M-18-166q-3-20 18-20t18 20q3 20-4 26l-4-26q-10-4-16-8-6 6-8 8l-2 26q-6-6-2-26z" fill="#2E1B10"/><path d="M-24-100h-20v34h26v-34z" fill="#E9B36A"/></g><g class="ch-client" style="--k:1"><use href="#ch-corps" fill="#8A9A7B"/><path d="M-20-172h40l-5-14h-30z" fill="#2A3324"/></g></g>')
A('</svg>')
open(C,'w',encoding='utf8').write('<div class="chantier needs-js" data-chantier data-etat="4" aria-hidden="true">'+''.join(o).replace('\n','')+'</div>')
print(os.path.getsize(C))
