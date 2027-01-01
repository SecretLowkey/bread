const u=Object.fromEntries([`ORA`,`AND`,`EOR`,`ADC`,`STA`,`LDA`,`CMP`,`SBC`,`ASL`,`ROL`,`LSR`,`ROR`,`INC`,`DEC`,`STX`,`STY`,`STZ`,`LDX`,`LDY`,`CPX`,`CPY`,`BIT`,`TSB`,`TRB`,`NOP`].map((e,t)=>[e,t+1])),O=Array(256).fill(null),A=(e,t)=>{for(let[n,r]of t)O[n]=[e,r]};[`ORA`,`AND`,`EOR`,`ADC`,`STA`,`LDA`,`CMP`,`SBC`].forEach((e,t)=>{let n=t<<5;A(e,[[n+1,9],[n+5,2],[n+9,1],[n+13,5],[n+17,10],[n+18,8],[n+21,3],[n+25,7],[n+29,6]])}),O[137]=[`BIT`,1],[`ASL`,`ROL`,`LSR`,`ROR`].forEach((e,t)=>{let n=t<<5;A(e,[[n+6,2],[n+10,11],[n+14,5],[n+22,3],[n+30,6]])}),A(`INC`,[[230,2],[238,5],[246,3],[254,6],[26,11]]),A(`DEC`,[[198,2],[206,5],[214,3],[222,6],[58,11]]),A(`STX`,[[134,2],[142,5],[150,4]]),A(`STY`,[[132,2],[140,5],[148,3]]),A(`STZ`,[[100,2],[116,3],[156,5],[158,6]]),A(`LDX`,[[162,1],[166,2],[174,5],[182,4],[190,7]]),A(`LDY`,[[160,1],[164,2],[172,5],[180,3],[188,6]]),A(`CPX`,[[224,1],[228,2],[236,5]]),A(`CPY`,[[192,1],[196,2],[204,5]]),A(`BIT`,[[36,2],[44,5],[52,3],[60,6]]),A(`TSB`,[[4,2],[12,5]]),A(`TRB`,[[20,2],[28,5]]),A(`NOP`,[[68,2],[84,3],[212,3],[244,3],[220,5],[252,5],[92,5],...[2,34,66,98,130,194,226].map(e=>[e,1])]);const I={IMM:1,ZP:2,ZPX:3,ZPY:4,ABS:5,ABX:6,ABY:7,IND:8,IZX:9,IZY:10,ACC:11},i=/* @__PURE__ */ new Uint8Array(256),a=/* @__PURE__ */ new Uint8Array(256);O.forEach((e,t)=>{e&&(i[t]=u[e[0]],a[t]=e[1])});const o=e=>e===5||e>=15&&e<=17,s=e=>e>=9&&e<=14||e===23||e===24;function*c(e){let t=e.a|0,n=e.x|0,r=e.y|0,c=e.sp??255,l=0,u=0,d=1,f=0,p=0,m=0,h=1,g,_,v,y,b,x,S,C,w=()=>u&128|(p?64:0)|32|(m?8:0)|(h?4:0)|(d?0:2)|f,ee=e=>{u=e,p=e&64,m=e&8,h=e&4,d=e&2?0:1,f=e&1};for(yield 65535,yield 65535,yield 256|c,c=c-1&255,yield 256|c,c=c-1&255,yield 256|c,c=c-1&255,_=yield 65532,v=yield 65533,l=_|v<<8;;){if(e.nmi||e.irq&&!h){let t=e.nmi?65530:65534;e.nmi=0,yield l,yield l,yield c|65792|l>>8<<17,yield(c=c-1&255)|65792|(l&255)<<17,yield(c=c-1&255)|65792|w()<<17,c=c-1&255,h=1,m=0,_=yield t,v=yield t+1,l=_|v<<8}if(e.pc=l,e.sync=1,b=yield l,e.sync=0,l=l+1&65535,S=i[b]){if((x=a[b])===11){yield l,g=t,S===9?(f=g>>7,g=g<<1&255):S===10?(C=g<<1|f,f=C>>8,g=C&255):S===11?(f=g&1,g>>=1):S===12?(C=g|f<<8,f=C&1,g=C>>1):g=S===13?g+1&255:g-1&255,t=u=d=g;continue}let e=o(S),i=s(S);if(x===1?(y=l,l=l+1&65535):x<=4?(y=yield l,l=l+1&65535,x!==2&&(yield y,y=y+(x===3?n:r)&255)):x<=7?(_=yield l,l=l+1&65535,v=yield l,l=l+1&65535,y=_|v<<8,x!==5&&(C=x===6?n:r,(_+C>255||e||i&&S>12)&&(yield l-1&65535),y=y+C&65535)):(g=yield l,l=l+1&65535,x===9&&(yield g,g=g+n&255),_=yield g,v=yield g+1&255,y=_|v<<8,x===10&&((_+r>255||e)&&(yield l-1&65535),y=y+r&65535)),e){yield y|65536|(S===5?t:S===15?n:S===16?r:0)<<17;continue}switch(g=yield y,S){case 1:t=u=d=t|g;break;case 2:t=u=d=t&g;break;case 3:t=u=d=t^g;break;case 4:case 8:{let e=S===4?g:g^255;if(C=t+e+f,p=~(t^e)&(t^C)&128,m){if(yield y,S===4){let e=(t&15)+(g&15)+f;e>9&&(e=(e+6&15)+16),C=(t&240)+(g&240)+e,p=~(t^g)&(t^C)&128,C>159&&(C+=96),f=+(C>255)}else{let e=(t&15)-(g&15)+f-1,n=t-g+f-1;f=+(C>255),n<0&&(n-=96),e<0&&(n-=6),C=n}}else f=C>>8;t=u=d=C&255;break}case 6:t=u=d=g;break;case 18:n=u=d=g;break;case 19:r=u=d=g;break;case 7:case 20:case 21:C=(S===7?t:S===20?n:r)-g,f=+(C>=0),u=d=C&255;break;case 22:d=t&g,x!==1&&(u=g,p=g&64);break;case 25:b===92&&(yield 65535,yield 65535,yield 65535,yield 65535);break;default:yield y,S===9?(f=g>>7,g=g<<1&255):S===10?(C=g<<1|f,f=C>>8,g=C&255):S===11?(f=g&1,g>>=1):S===12?(C=g|f<<8,f=C&1,g=C>>1):S===13?g=g+1&255:S===14?g=g-1&255:S===23?(d=t&g,g|=t):(d=t&g,g&=~t),S<15&&(u=d=g),yield y|65536|g<<17}}else if((b&7)==7){let e=1<<(b>>4&7),t=b&128;y=yield l,l=l+1&65535,g=yield y,yield y,b&8?(_=yield l,l=l+1&65535,!!(g&e)==!!t&&(yield l,((y=l+(_<<24>>24)&65535)^l)&65280&&(yield l),l=y)):yield y|65536|(t?g|e:g&~e)<<17}else if((b&31)==16||b===128){_=yield l,l=l+1&65535;let e;switch(b){case 16:e=!(u&128);break;case 48:e=u&128;break;case 80:e=!p;break;case 112:e=p;break;case 144:e=!f;break;case 176:e=f;break;case 208:e=d;break;case 240:e=!d;break;default:e=1}e&&(yield l,((y=l+(_<<24>>24)&65535)^l)&65280&&(yield l),l=y)}else switch(b){case 0:yield l,l=l+1&65535,yield c|65792|l>>8<<17,yield(c=c-1&255)|65792|(l&255)<<17,yield(c=c-1&255)|65792|(w()|16)<<17,c=c-1&255,h=1,m=0,_=yield 65534,v=yield 65535,l=_|v<<8;break;case 32:_=yield l,l=l+1&65535,yield 256|c,yield c|65792|l>>8<<17,yield(c=c-1&255)|65792|(l&255)<<17,c=c-1&255,v=yield l,l=_|v<<8;break;case 96:yield l,yield 256|c,c=c+1&255,_=yield 256|c,c=c+1&255,v=yield 256|c,yield l=_|v<<8,l=l+1&65535;break;case 64:yield l,yield 256|c,c=c+1&255,ee(yield 256|c),c=c+1&255,_=yield 256|c,c=c+1&255,v=yield 256|c,l=_|v<<8;break;case 76:_=yield l,v=yield l+1&65535,l=_|v<<8;break;case 108:case 124:_=yield l,v=yield l+1&65535,yield l+1&65535,y=(_|v<<8)+(b===124?n:0)&65535,_=yield y,v=yield y+1&65535,l=_|v<<8;break;case 72:case 218:case 90:case 8:yield l,yield c|65792|(b===72?t:b===218?n:b===90?r:w()|16)<<17,c=c-1&255;break;case 104:case 250:case 122:case 40:yield l,yield 256|c,c=c+1&255,g=yield 256|c,b===40?ee(g):(u=d=g,b===104?t=g:b===250?n=g:r=g);break;case 219:for(;;)e.stopped=1,yield l;case 203:for(yield l,yield l;!e.irq&&!e.nmi;)yield l;break;default:if((b&15)==3||(b&15)==11)break;switch(yield l,b){case 24:f=0;break;case 56:f=1;break;case 88:h=0;break;case 120:h=1;break;case 184:p=0;break;case 216:m=0;break;case 248:m=1;break;case 170:n=u=d=t;break;case 168:r=u=d=t;break;case 138:t=u=d=n;break;case 152:t=u=d=r;break;case 186:n=u=d=c;break;case 154:c=n;break;case 232:n=u=d=n+1&255;break;case 200:r=u=d=r+1&255;break;case 202:n=u=d=n-1&255;break;case 136:r=u=d=r-1&255}}}}const l=[[-34,-41],[34,-41],[-34,-19],[34,-19],[-34,3],[34,3]],e=[[`U5`,`U6`,`U45`,`U7`,`U1`],[`U4`,`U44`,`U3`,`U2`],[`U8`,`U9`,`U10`,`U11`,`U12`,`U13`],[`U14`,`U15`,`U16`,`U17`,`U18`],[`U37`,`U38`,`U39`,`U40`,`U41`,`U19`],[`SW`,`RC`,`U21`,`U22`,`PS`]],d={U1:40,U2:28,U3:28,U4:20,U44:20,U13:16,U14:20,U15:20,U16:20,U19:20,U21:24,U22:24,U39:16,SW:6,RC:4,PS:4},f={};e.forEach((e,t)=>{let n=e.map(e=>(d[e]||14)/2),r=n.reduce((e,t)=>e+t),i=Math.min(5,Math.floor((61-r)/(e.length-1))),a=-Math.floor((r+i*(e.length-1))/2);e.forEach((e,r)=>{f[e]={b:t,x:l[t][0]+a,z:l[t][1],n:d[e]||14,wide:(d[e]||14)>=24?3.5:1.5,len:n[r],small:!/^U/.test(e)},a+=n[r]+i})});const p={PN:[-66.5,32,92/31,16.7],KP:[42,8,2,18.1],BT:[27.6,5,.85,37.2]};function m(e){let[t,n]=e.split(`.`),r=+n;if(t===`V`||t===`G`)return f[n],null;if(p[t]){let[e,,n,i]=p[t];return{x:e+(r-1)*n,z:i,d:-1,far:1}}let i=f[t];if(i.small)return{x:i.x+r-1,z:i.z+1.5,d:1,first:2.5};let a=r>i.n/2;return{x:i.x+(a?i.n-r:r-1),z:i.z+(a?-i.wide:i.wide),d:a?-1:1,first:i.wide+1}}const h=(e,t)=>{let n=m(e),r=m(t);return Math.hypot(n.x-r.x,n.z-r.z)},g={U1:[`65C02`,40,`The brain`,`Runs one tiny step at a time. Everything else exists to feed it.`],U2:[`RAM 32K`,28,`Memory`,`Remembers things while the power is on.`],U3:[`ROM 32K`,28,`The program`,`The instructions, burned in for good.`],U4:[`74HCT541`,20,`Write gate`,`Lets the brain talk to the memory.`],U44:[`74HCT573`,20,`Read catcher`,`Holds what memory said until the brain has read it.`],U5:[`74HC14`,14,`Heartbeat`,`Makes the beat the whole machine runs on.`],U6:[`74HCT74`,14,`Beat splitter`,`Cuts every beat into steps.`],U45:[`74HCT74`,14,`Beat splitter 2`,`The last steps of every beat.`],U7:[`74AC14`,14,`Clock driver`,`Gives the brain a clean, sharp beat.`],U8:[`74HCT04`,14,`Flipper`,`Turns yes into no and no into yes.`],U9:[`74HC30`,14,`Address spotter`,`Notices when the brain wants the buttons or the screen.`],U10:[`74HCT00`,14,`Traffic control`,`Decides who may talk.`],U11:[`74HCT08`,14,`Timing gate`,`Opens and closes the doors on time.`],U12:[`74HCT32`,14,`Write guard`,`Passes writes on to the right place.`],U13:[`74HCT138`,16,`Switchboard`,`Picks which part the brain is calling.`],U14:[`74HCT541`,20,`Keypad reader`,`Shows the brain which key is down.`],U15:[`74HCT541`,20,`Button reader`,`Shows the brain the five big buttons.`],U16:[`74HCT273`,20,`Output latch`,`Holds what the brain sends to the screen.`],U17:[`74HC14`,14,`Button cleaner`,`Smooths out shaky button presses.`],U18:[`74HC10`,14,`Read window`,`Opens memory for reading, and can blank the screen.`],U19:[`74HCT244`,20,`Screen buffer`,`Passes data on to the screen drivers.`],U21:[`MAX7219`,24,`Screen driver, left`,`Lights the left eight digits.`],U22:[`MAX7219`,24,`Screen driver, right`,`Lights the right eight digits.`],U37:[`74HCT74`,14,`The locks`,`Once something is locked, only a power cut unlocks it.`],U38:[`74HCT74`,14,`The alarm`,`Trips when something tries to change locked memory.`],U39:[`74HCT157`,16,`Lock picker`,`Checks the right lock.`],U40:[`74HCT08`,14,`Lock check`,`Is this memory locked?`],U41:[`74HCT32`,14,`Lock logic`,`Stops a forbidden write before it lands.`],KP:[`KEYPAD`,8],BT:[`BUTTONS`,6],PN:[`SCREEN`,32],SW:[`SUPERVISOR`,3],RC:[`RESET`,2],PS:[`SCREEN SWITCH`,2]},_={},v={},y=(e,t,n)=>{_[e]=t.split(` `),v[e]=n};y(`MASTER`,`U5.2 U6.3 U6.11 U45.11`,`The heartbeat. Every part moves when this ticks.`),y(`POR`,`SW.1 U5.3`,`Tells the machine that the power is good.`),y(`PORI`,`U5.4 U5.5`,`Wakes the machine up.`),y(`COLD`,`U5.6 RC.2 U6.1 U6.13 U45.1 U45.13 U11.9 U37.1 U37.13 U38.1`,`Starts everything from zero after power-on.`),y(`RCN`,`RC.1 U5.9`,`The reset button.`),y(`RCI`,`U5.8 U5.11`,`Part of reset.`),y(`RCR`,`U5.10 U11.10`,`Lets the brain start.`),y(`CPURST`,`U11.8 U1.40 U11.5 U16.1 U18.1 U40.13`,`Reset. Holds the brain still until all is ready.`),y(`QA`,`U6.5 U6.12 U45.3 U11.1 U18.3`,`Step one of every beat.`),y(`QAN`,`U6.6 U7.1 U7.3 U4.1`,`The beat, flipped.`),y(`QBN`,`U6.8 U11.2`,`Step two, flipped.`),y(`QB`,`U6.9 U45.12 U10.12`,`Step two of every beat.`),y(`QCN`,`U45.8 U6.2 U18.4`,`Step three, which starts the next beat.`),y(`RWBC`,`U45.5 U10.13`,`Remembers if this beat is a read.`),y(`PHI2`,`U7.2 U1.37`,`The brain’s own beat. Without it, it never thinks again.`),y(`PHI2F`,`U7.4 U38.3`,`The beat for the alarm.`);const b=[10,9,8,7,6,5,4,3,25,24,21,23,2,26,1],x=[10,9,8,7,6,5,4,3,25,24,21,23,2,26,27],S={8:12,9:11,10:6,11:5,12:4,13:3,14:2};for(let e=0;e<15;e++)y(`A`+e,`U1.${e<12?9+e:10+e} U3.${x[e]} U2.${b[e]}${e<3?` U13.`+(e+1):``}${S[e]?` U9.`+S[e]:``}${e===13?` U39.1`:e===14?` U40.2`:``}`,`Address line ${e}. Says where in memory to look.`);y(`A15`,`U1.25 U8.1`,`Address line 15. Chooses the program or everything else.`);const C=[11,12,13,15,16,17,18,19],w=[3,4,7,8,13,14,17,18];for(let e=0;e<8;e++)y(`CD`+e,`U1.${33-e} U4.${2+e} U44.${19-e}`,`Data line ${e}, brain side. Carries one bit of every thought.`),y(`PD`+e,`U4.${18-e} U44.${2+e} U3.${C[e]} U2.${C[e]} U14.${18-e} U15.${18-e} U16.${w[e]}`,`Data line ${e}, memory side. Carries one bit of everything it reads and writes.`);y(`RWB`,`U1.34 U8.3 U18.5 U4.19 U45.2`,`Reading or writing? The brain decides with this one wire.`),y(`NRWB`,`U8.4 U10.5 U40.10`,`The same question, flipped.`),y(`NA15`,`U8.2 U3.20 U9.1 U10.1`,`Switches the program chip on.`),y(`ION`,`U9.8 U10.2 U13.4`,`The brain is calling the buttons or the screen.`),y(`RAMCE`,`U10.3 U2.20 U8.5`,`Switches the memory on.`),y(`RAMSEL`,`U8.6 U40.1`,`Memory is in use.`),y(`EARLY`,`U11.3 U11.4 U44.11`,`The moment data may move.`),y(`EOK`,`U11.6 U10.4`,`Data may move, and we are not in reset.`),y(`WRPH`,`U10.6 U12.10 U12.12 U41.10 U41.12`,`Write now.`),y(`RDWIN`,`U18.6 U3.22 U2.22 U14.19 U15.19 U11.12`,`Read now.`),y(`HOLD`,`U10.11 U11.13`,`Keep holding the data.`),y(`LOE`,`U11.11 U44.1`,`Hand the data to the brain.`),y(`Y0`,`U13.15 U14.1`,`Calling the keypad.`),y(`Y1`,`U13.14 U15.1`,`Calling the buttons.`),y(`Y2`,`U13.13 U12.9`,`Calling the screen.`),y(`Y3`,`U13.12 U41.9`,`Calling the first lock.`),y(`Y4`,`U13.11 U41.13`,`Calling the second lock.`),y(`WRG`,`U12.8 U16.11`,`Send this to the screen now.`),y(`RAMWE`,`U12.11 U2.27`,`Write this to memory now.`),y(`WBLK`,`U41.6 U12.13`,`Stops writes to locked memory.`),y(`DIN`,`U16.2 U19.2`,`The picture, one bit at a time.`),y(`DCLK`,`U16.5 U19.4`,`Steps the picture along.`),y(`LOAD`,`U16.15 U19.6`,`Shows the finished picture.`),y(`DEN`,`U16.16 U18.2`,`Screen on or off.`),y(`DOE`,`U18.12 U19.1 U8.9`,`Lets data through to the screen.`),y(`DON`,`U8.8 PS.1`,`Turns on the power for the screen.`),y(`DISPV`,`PS.2 U21.19 U22.19`,`Power for the screen drivers.`),y(`MXDIN`,`U19.18 U21.1`,`The picture on its way to the screen.`),y(`MXCLK`,`U19.16 U21.13 U22.13`,`The screen’s own beat.`),y(`MXLD`,`U19.14 U21.12 U22.12`,`Tells both halves to show the picture.`),y(`MXD2`,`U21.24 U22.1`,`Hands the picture from the left half to the right.`),[6,9,12,19].forEach((e,t)=>y(`KR`+t,`U16.${e} KP.${t+1}`,`Checks keypad row ${t+1}.`));for(let e=0;e<4;e++)y(`KC`+e,`KP.${5+e} U14.${2+e}`,`Hears keypad column ${e+1}.`);[`ENTER`,`NEXT`,`BACK`,`LOCK`,`STEAL`].forEach((e,t)=>{y(`BT`+t,`BT.${t+1} U17.${[1,3,5,9,11][t]}`,`The ${e} button.`),y(`BO`+t,`U17.${[2,4,6,8,10][t]} U15.${2+t}`,`The ${e} button, cleaned up.`)}),y(`SETM`,`U41.8 U37.3`,`Closes the first lock.`),y(`MSGL`,`U37.5 U39.2 U15.7`,`First lock is closed.`),y(`SETR`,`U41.11 U37.11`,`Closes the second lock.`),y(`RESL`,`U37.9 U39.3 U15.8`,`Second lock is closed.`),y(`FNX`,`U41.3 U38.2`,`The alarm is about to trip.`),y(`FAULT`,`U38.5 U41.1 U41.4 U15.9`,`The alarm.`),y(`FAULTN`,`U38.6 U18.13`,`Blanks the screen when the alarm trips.`),y(`SEL`,`U39.4 U40.5`,`Is the lock for this spot closed?`),y(`HIR`,`U40.3 U40.4`,`Writing to the part that can be locked.`),y(`PROT`,`U40.6 U40.9 U41.5`,`This spot is locked.`),y(`ATT`,`U40.8 U40.12`,`Someone is trying to write to a locked spot.`),y(`BADW`,`U40.11 U41.2`,`Caught one.`);const ee=[14,16,20,23,21,15,17,22],te=[2,11,6,7,3,10,5,8];for(let e=0;e<2;e++)for(let t=0;t<8;t++)y(`SG${e}${t}`,`U2${e+1}.${ee[t]} PN.${e*16+t+1}`,`One stroke on every ${e?`right`:`left`}-hand digit.`),y(`DG${e}${t}`,`U2${e+1}.${te[t]} PN.${e*16+t+9}`,`Digit ${e*8+t+1} on the screen.`);const T={};for(let[e,[t,n]]of Object.entries(g))/^U/.test(e)&&(T[e]=t===`65C02`?[8,21]:t===`MAX7219`?[0,4]:[n,n/2]);const E=[];for(let[e,t]of Object.entries(_)){let n=t[0],r=t.slice(1);for(;r.length;){r.sort((e,t)=>h(n,e)-h(n,t));let t=r.shift();E.push({net:e,a:n,b:t}),n=t}}for(let[e,[t,n]]of Object.entries(T))t&&E.push({net:`+5V`,a:`V.`+e,b:`${e}.${t}`}),E.push({net:`GND`,a:`G.`+e,b:`${e}.${n}`});E.forEach((e,t)=>e.id=t),v[`+5V`]=`Power. Without it this chip is just a black rectangle.`,v.GND=`Ground. Electricity needs a way home.`;const ne={U1:[2,4,6,36,38],U44:[...Array(8)].map((e,t)=>12+t),U2:C,U14:[2,3,4,5,6,7,8,9],U17:[1,3,5,9,11],U5:[3]},re={"U6.4":1,"U6.10":1,"U45.4":1,"U45.10":1,"U3.1":1,"U13.5":0,"U13.6":1,"U37.2":1,"U37.4":1,"U37.10":1,"U37.12":1,"U38.4":1,"U10.9":0,"U10.10":0,"U12.1":0,"U12.2":0,"U12.4":0,"U12.5":0,"U39.15":0,"U19.19":1},D=65536;var t=class{constructor(e,t=7){this.rom=e,this.ram=/* @__PURE__ */ new Uint8Array(32768),this.seed=t,this.out=new Uint8Array(E.length),this.on=!1,this.keys=0,this.btn=0,this.rst=0,this.ticks=0,this.sprint=0,this.pin={},this.names=[];let n=e=>(e in this.pin||(this.pin[e]=this.names.length,this.names.push(e)),this.pin[e]);for(let[e,[,t]]of Object.entries(g))for(let r=1;r<=t;r++)n(`${e}.${r}`);for(let e of E)e.pa=n(e.a),e.pb=n(e.b);n(`VCC`),n(`GNDR`);let r=this.n=this.names.length;this.node=new Int32Array(r),this.drv=new Uint8Array(r).fill(2),this.val=new Uint8Array(r),this.pull=new Uint8Array(r),this.tog=new Uint32Array(r),this.pulled=new Uint8Array(r),this.drvs=Array(r),this.subs=Array(r),this.tie=new Uint8Array(r).fill(2);for(let[e,t]of Object.entries(re))this.tie[this.pin[e]]=t;for(let[e,t]of Object.entries(ne))for(let n of t)this.pulled[this.pin[`${e}.${n}`]]=1;this.chips=[],this.byU={},this.make();let i=this.chips.length;this.qa=new Int32Array(i),this.qb=new Int32Array(i),this.ql=0,this.inq=new Uint8Array(i),this.pend=new Int32Array(r),this.pv=new Uint8Array(r),this.pl=0,this.float=[],this.wire()}rnd(){let e=this.seed;return e^=e<<13,e^=e>>>17,e^=e<<5,this.seed=e,e>>>0}wire(){let{n:e,pin:t}=this,n=new Int32Array(e).map((e,t)=>t),r=e=>{for(;n[e]!==e;)e=n[e]=n[n[e]];return e},i=this.val.slice(),a=this.node.slice(),o=(e,t)=>{e=r(e),t=r(t),e!==t&&(n[t]=e)};E.forEach((e,t)=>{this.out[t]||o(e.pa,e.pb)});for(let e in T)o(t.VCC,t[`V.`+e]??t.VCC),o(t.GNDR,t[`G.`+e]??t.GNDR);for(let t=0;t<e;t++)this.node[t]=r(t),this.drvs[t]=null,this.subs[t]=null,this.pull[t]=0;for(let t=0;t<e;t++){let e=this.node[t];this.pulled[t]&&(this.pull[e]=1)}for(let e of this.chips){let[n,r]=T[e.u]||[0,0];e.live=(!n||this.node[t[`${e.u}.${n}`]]===this.node[t.VCC])&&(!r||this.node[t[`${e.u}.${r}`]]===this.node[t.GNDR]);for(let t of e.o)(this.drvs[this.node[t]]??=[]).push(t);for(let t of e.i){let n=this.subs[this.node[t]]??=[];n.includes(e.k)||n.push(e.k)}}for(let t=0;t<e;t++){let e=this.node[t];e===t&&(this.val[t]=i[a[t]]),this.tie[t]!==2&&this.tiev(t,e)}this.float=[];for(let t=0;t<e;t++)this.node[t]===t&&!this.drvs[t]&&this.subs[t]&&!this.pull[t]&&this.tied?.[t]===void 0&&this.float.push(t);if(this.on){for(let e of this.chips)this.wake(e.k);for(let t=0;t<e;t++)this.node[t]===t&&this.res(t);this.settle()}}tiev(e,t){(this.tied??={})[t]=this.tie[e]}wake(e){this.inq[e]||(this.inq[e]=1,this.qa[this.ql++]=e)}res(e){let t=this.drvs[e],n=2;if(this.tied&&this.tied[e]!==void 0)n=this.tied[e];else if(t)for(let e=0;e<t.length;e++){let r=this.drv[t[e]];r!==2&&(n===2?n=r:n!==r&&(n=0,this.clash++))}if(n===2){if(this.pull[e])n=1;else return}if(this.val[e]!==n){this.val[e]=n,this.tog[e]++;let t=this.subs[e];if(t)for(let e=0;e<t.length;e++)this.wake(t[e])}}set(e,t){this.drv[e]!==t&&(this.pend[this.pl]=e,this.pv[this.pl++]=t)}settle(){let{chips:e,inq:t,pend:n,pv:r,drv:i,node:a}=this,o=0;for(;this.ql&&o++<400;){let o=this.qa,s=this.ql;this.qa=this.qb,this.qb=o,this.ql=0,this.pl=0;for(let n=0;n<s;n++){let r=e[o[n]];if(t[o[n]]=0,r.live)r.f();else for(let e of r.o)this.set(e,2)}let c=this.pl;for(let e=0;e<c;e++){let t=n[e];i[t]=r[e],this.res(a[t])}this.pl=0}}power(e){if(this.on=e,e){this.t0=this.ticks;for(let e=0;e<32768;e++)this.ram[e]=this.rnd();for(let e=0;e<this.n;e++)this.drv[e]=2,this.val[e]=this.pull[e];this.clash=0,this.osc=0;for(let e of this.chips)e.zero?.();this.wire()}else{for(let e of this.chips)/^U2[12]/.test(e.u)&&e.zero();this.drv.fill(2),this.val.fill(0)}}add(e,t,n,r,i={}){let a=t=>this.pin[`${e}.${t}`],o={u:e,k:this.chips.length,i:t.map(a),o:n.map(a),live:!0,f:null,...i};return o.f=r(o),this.chips.push(o),(this.byU[e]??=[]).push(o),o}make(){let e=this,t=t=>e.val[e.node[t]],n=(n,r,i)=>{for(let[a,o]of r)e.add(n,a,[o],n=>{let[r,a,o]=n.i,s=n.o[0];return i===`inv`?()=>e.set(s,t(r)^1):i===`nand`?()=>e.set(s,t(r)&t(a)^1):i===`and`?()=>e.set(s,t(r)&t(a)):i===`or`?()=>e.set(s,t(r)|t(a)):()=>e.set(s,t(r)&t(a)&t(o)^1)})};n(`U5`,[[[3],4],[[5],6],[[9],8],[[11],10]],`inv`),this.add(`U5`,[],[2],t=>()=>e.set(t.o[0],e.osc)),this.oscp=this.chips.at(-1).k,n(`U7`,[[[1],2],[[3],4]],`inv`),n(`U8`,[[[1],2],[[3],4],[[5],6],[[9],8]],`inv`),n(`U17`,[[[1],2],[[3],4],[[5],6],[[9],8],[[11],10]],`inv`);let r=[[[1,2],3],[[4,5],6],[[9,10],8],[[12,13],11]];n(`U10`,[r[0],r[1],r[3]],`nand`),n(`U11`,r,`and`),n(`U12`,[r[2],r[3]],`or`),n(`U40`,r,`and`),n(`U41`,r,`or`),n(`U18`,[[[1,2,13],12],[[3,4,5],6]],`nand3`),this.add(`U9`,[1,2,3,4,5,6,11,12],[8],n=>{let r=n.i;return()=>{let i=1;for(let e=0;e<8;e++)i&=t(r[e]);e.set(n.o[0],i^1)}}),this.add(`U13`,[1,2,3,4,5,6],[15,14,13,12,11,10,9,7],n=>{let[r,i,a,o,s,c]=n.i;return()=>{let l=!t(o)&&!t(s)&&t(c)?t(r)|t(i)<<1|t(a)<<2:-1;for(let t=0;t<8;t++)e.set(n.o[t],t===l?0:1)}}),this.add(`U39`,[1,2,3,15],[4],n=>{let[r,i,a,o]=n.i;return()=>e.set(n.o[0],t(o)?0:t(r)?t(a):t(i))});for(let n of[`U4`,`U14`,`U15`])this.add(n,[1,19,2,3,4,5,6,7,8,9],[18,17,16,15,14,13,12,11],n=>()=>{let r=!t(n.i[0])&&!t(n.i[1]);for(let i=0;i<8;i++)e.set(n.o[i],r?t(n.i[i+2]):2)});this.add(`U19`,[1,2,4,6],[18,16,14],n=>()=>{let r=!t(n.i[0]);for(let i=0;i<3;i++)e.set(n.o[i],r?t(n.i[i+1]):2)}),this.add(`U44`,[1,11,2,3,4,5,6,7,8,9],[19,18,17,16,15,14,13,12],n=>{let r=0;return()=>{if(t(n.i[1])){r=0;for(let e=0;e<8;e++)r|=t(n.i[e+2])<<e}let i=!t(n.i[0]);for(let t=0;t<8;t++)e.set(n.o[t],i?r>>t&1:2)}});let i=(n,[r,i,a,o,s,c])=>this.add(n,[r,i,a,o],[s,c],n=>{let r=0,i=1;return n.zero=()=>{r=e.rnd()&1,i=1},()=>{let a=t(n.i[2]);t(n.i[0])?t(n.i[3])?a&&!i&&(r=t(n.i[1])):r=1:r=0,i=a,e.set(n.o[0],r),e.set(n.o[1],r^1)}});for(let e of[`U6`,`U45`,`U37`])i(e,[1,2,3,4,5,6]),i(e,[13,12,11,10,9,8]);i(`U38`,[1,2,3,4,5,6]),this.add(`U16`,[1,11,3,4,7,8,13,14,17,18],[2,5,6,9,12,15,16,19],n=>{let r=0,i=1;return n.zero=()=>{r=e.rnd()&255,i=1},()=>{let a=t(n.i[1]);if(!t(n.i[0]))r=0;else if(a&&!i){r=0;for(let e=0;e<8;e++)r|=t(n.i[e+2])<<e}i=a;for(let t=0;t<8;t++)e.set(n.o[t],r>>t&1)}});let a=e=>{let n=0;for(let r=0;r<e.length;r++)n|=t(e[r])<<r;return n},o=[11,12,13,15,16,17,18,19];this.add(`U3`,[20,22,10,9,8,7,6,5,4,3,25,24,21,23,2,26,27],o,n=>{let r=n.i.slice(2);return()=>{if(t(n.i[0])|t(n.i[1])){for(let t=0;t<8;t++)e.set(n.o[t],2);return}let i=e.rom[a(r)];for(let t=0;t<8;t++)e.set(n.o[t],i>>t&1)}}),this.add(`U2`,[20,22,27,10,9,8,7,6,5,4,3,25,24,21,23,2,26,1,...o],o,n=>{let r=n.i.slice(3,18),i=n.i.slice(18);return()=>{let o=!t(n.i[0]);if(o&&!t(n.i[2])){e.ram[a(r)]=a(i);for(let t=0;t<8;t++)e.set(n.o[t],2);return}if(!o||t(n.i[1])){for(let t=0;t<8;t++)e.set(n.o[t],2);return}let s=e.ram[a(r)];for(let t=0;t<8;t++)e.set(n.o[t],s>>t&1)}});let s=[9,10,11,12,13,14,15,16,17,18,19,20,22,23,24,25],l=[33,32,31,30,29,28,27,26];this.add(`U1`,[37,40,2,36,4,6],[...s,34,...l],n=>{let r=l.map(t=>e.pin[`U1.`+t]),i=e.cpu={},a=null,o=0,s=0,u=1;n.zero=()=>{a=null,o=e.rnd()&65535,s=0,e.cycles=0,e.beat=-1,i.a=e.rnd()&255,i.x=e.rnd()&255,i.y=e.rnd()&255,i.sp=e.rnd()&255,i.stopped=0};let d=()=>{let r=t(n.i[3]);for(let t=0;t<16;t++)e.set(n.o[t],r?o>>t&1:2);e.set(n.o[16],r?o&D?0:1:2)},f=()=>{for(let t=17;t<25;t++)e.drv[n.o[t]]!==2&&e.set(n.o[t],2)};return()=>{let l=t(n.i[0]);if(!t(n.i[1])){(a||s!==l)&&(a=null,o=65535,i.stopped=0,d(),f()),s=l;return}let p=t(n.i[5]);if(u&&!p&&(i.nmi=1),u=p,i.irq=!t(n.i[4]),l&&!s){if(o&D&&a)for(let t=0;t<8;t++)e.set(n.o[17+t],o>>17+t&1)}else if(!l&&s){if(e.cycles++,!a)a=c(i),o=a.next().value;else if(t(n.i[2])||o&D){let n=0;for(let e=0;e<8;e++)n|=t(r[e])<<e;if(o=a.next(n).value,e.sprint>0){for(;e.sprint-->0&&!i.stopped;){let t=o&65535;if(t>16383&&t<32768)break;e.cycles++,o&D?(t<16384&&(e.ram[t]=o>>17),o=a.next(0).value):o=a.next(t<32768?e.ram[t]:e.rom[t&32767]).value}e.sprint=0}i.sync&&i.pc===e.home&&(e.beat=e.cycles)}d(),f()}s=l}});for(let n of[`U21`,`U22`])this.add(n,[1,13,12,19],[24],n=>{n.reg=/* @__PURE__ */ new Uint8Array(16);let r=0,i=0,a=0;return n.zero=()=>{n.reg.fill(0),r=0,i=a=0},()=>{if(!t(n.i[3])){n.reg.fill(0),e.set(n.o[0],2);return}let o=t(n.i[1]),s=t(n.i[2]);o&&!i&&(r=(r<<1|t(n.i[0]))&131071),!o&&i&&e.set(n.o[0],r>>15&1),s&&!a&&(n.reg[r>>8&15]=r&255),i=o,a=s}});this.add(`KP`,[1,2,3,4],[5,6,7,8],n=>()=>{for(let r=0;r<4;r++){let i=2;for(let a=0;a<4;a++)e.keys>>a*4+r&1&&!t(n.i[a])&&(i=0);e.set(n.o[r],i)}}),this.add(`BT`,[],[1,2,3,4,5],t=>()=>{for(let n=0;n<5;n++)e.set(t.o[n],e.btn>>n&1?0:2)}),this.add(`SW`,[],[1],t=>()=>e.set(t.o[0],+(e.ticks-e.t0>600))),this.add(`RC`,[2],[1],n=>{let r=0;return n.step=()=>{r=t(n.i[0])&&!e.rst?r+1:0,n.full=r>300,e.set(n.o[0],+!!n.full)},n.zero=()=>{r=0,n.full=!1},()=>{t(n.i[0])||(r=0,n.full=!1),e.set(n.o[0],+(r>300))}}),this.add(`PS`,[1],[2],n=>()=>e.set(n.o[0],+!!t(n.i[0]))),this.rc=this.byU.RC[0],this.hand=[`KP`,`BT`,`SW`].map(e=>this.byU[e][0].k)}touch(){for(let e of this.hand)this.wake(e)}tick(){if(this.osc^=1,this.wake(this.oscp),this.osc){this.ticks++;let e=this.ticks-this.t0;if(e===601&&this.touch(),!(e&15)&&(this.rst||!this.rc.full)){for(let e=0;e<16;e++)this.rc.step();this.wake(this.rc.k)}if(this.float.length&&!(e&7)){for(let e of this.float)if(this.rnd()%5==0){this.val[e]^=1,this.tog[e]++;for(let t of this.subs[e])this.wake(t)}}}this.settle()}screen(e){let t=this.pin,n=this.node;for(let r=0;r<2;r++){let i=this.byU[`U2`+(r+1)][0],a=i.reg,o=this.on&&i.live&&a[12]&1,s=this.on&&i.live&&a[15]&1,c=a[11]&7;for(let i=0;i<8;i++){let l=0;if((o||s)&&n[t[`U2${r+1}.${ie[i]}`]]===n[t[`PN.${r*16+i+9}`]]&&(s||i<=c)){let e=s?255:a[9]>>i&1?oe[a[i+1]&15]|a[i+1]&128:a[i+1];for(let i=0;i<8;i++)e&(i===7?128:64>>i)&&n[t[`U2${r+1}.${ae[i]}`]]===n[t[`PN.${r*16+i+1}`]]&&(l|=1<<i)}e[r*8+i]=l}}return e}};const ie=[2,11,6,7,3,10,5,8],ae=[14,16,20,23,21,15,17,22],oe=[126,48,109,121,51,91,95,112,127,123,1,79,55,14,103,0],se={};O.forEach((e,t)=>{e&&e[0]!==`NOP`&&((se[e[0]]??={})[e[1]]=t)});const ce={BRK:0,RTI:64,RTS:96,PHP:8,PLP:40,PHA:72,PLA:104,PHX:218,PLX:250,PHY:90,PLY:122,CLC:24,SEC:56,CLI:88,SEI:120,CLV:184,CLD:216,SED:248,TAX:170,TAY:168,TXA:138,TYA:152,TSX:186,TXS:154,INX:232,INY:200,DEX:202,DEY:136,NOP:234,STP:219,WAI:203},le={BPL:16,BMI:48,BVC:80,BVS:112,BCC:144,BCS:176,BNE:208,BEQ:240,BRA:128},k=2n**255n-19n,n=2n**252n+27742317777372353535851937790883648493n,j=(e,t=k)=>(e%t+t)%t,ue=(e,t)=>{let n=1n;for(e=j(e);t;t>>=1n)t&1n&&(n=n*e%k),e=e*e%k;return n},de=e=>ue(e,k-2n),et=j(-121665n*de(121666n)),tt=([e,t],[n,r])=>{let i=et*e%k*n%k*t%k*r%k;return[j((e*r+t*n)*de(1n+i)),j((t*r+e*n)*de(j(1n-i)))]},nt=[15112221349535400772501151409588531511454012693041857206046113283949847762202n,46316835694926478169428394003475163141307993866256225615783033603165251855960n],M=(e,t)=>[...Array(t)].map((t,n)=>Number(e>>BigInt(8*n)&255n)),N=e=>{let t=[];for(let n=0;n<e.length;n+=32)t.push(` .byte `+e.slice(n,n+32).join(`,`));return t.join(`
`)},P=(e,t)=>[...Array(e)].map((e,n)=>t(n)).join(`
`),F=[];for(let e=2;F.length<80;e++)F.every(t=>e%t)&&F.push(e);const rt=(e,t)=>{let n=0n,r=1n<<80n;for(;n<r;){let i=n+r+1n>>1n;i**t<=e?n=i:r=i-1n}return n&(1n<<64n)-1n},it=F.map(e=>rt(BigInt(e)<<192n,3n)),r=F.slice(0,8).map(e=>rt(BigInt(e)<<128n,2n)),L=(e,t,n,r)=>{let i=t>>3,a=t&7,o=0;a>4&&(i++,o=8-a,a=0);let s=P(8,t=>` lda ${e}+${(t+i)%8}
 sta U+${t}`)+`
`;return s+=P(a,()=>` lda U
 lsr
`+P(8,e=>` ror U+${7-e}`))+`
`+P(o,()=>` lda U+7
 asl
`+P(8,e=>` rol U+${e}`))+`
`,n&&(s+=` lda U+7
 and #${255>>t}
 sta U+7
`),s+P(8,e=>r?` lda U+${e}
 sta V+${e}`:` lda V+${e}
 eor U+${e}
 sta V+${e}`)+`
`},at=(e,t)=>` clc
`+P(8,n=>` lda ${e}+${n}
 adc ${t}+${n}
 sta ${e}+${n}`)+`
`,R=Object.fromEntries(`X Y Z T A B C D E F G H YP YM TD t0 t1 t2 t3 zi ax ay one zero`.split(` `).map((e,t)=>[e,t])),ot={mul:1,sqr:2,add:3,sub:4},st=(e,t)=>`${e}: .byte ${t.trim().split(/\s*;\s*/).map(e=>{let[t,n,r,i]=e.split(` `);return[ot[t],R[n],R[r],t===`sqr`?i||1:R[i]].join(`,`)}).join(`,`)},0`,ct=`
; ==== numbers modulo 2^255 - 19, 32 bytes each
mrow: ldy FA,x     ; add FA[x] times FB into FR, from column VJ
 sty P1L
 sty P1H
 tya
 eor #$ff
 sta P2L
 sta P2H
 stz CY
 jmp (VJ)
${P(32,e=>`mr${e}: ldy FB+${e}
 sec
 lda (P1L),y
 sbc (P2L),y
 sta TL
 lda (P1H),y
 sbc (P2H),y
 tay
 clc
 lda TL
 adc CY
 bcc ma${e}
 iny
 clc
ma${e}: adc FR+${e},x
 bcc mb${e}
 iny
mb${e}: sta FR+${e},x
 sty CY`)}
mr32: lda CY
 sta FR+32,x
 rts
mrl: .byte ${[...Array(33)].map((e,t)=>`<mr`+t).join(`,`)}
mrh: .byte ${[...Array(33)].map((e,t)=>`>mr`+t).join(`,`)}
wipe: ${P(32,e=>` stz FR+${e}`)}
 rts
fmul: jsr wipe
 lda #<mr0
 sta VJ
 lda #>mr0
 sta VJ+1
 ldx #0
fm1: jsr mrow
 inx
 cpx #32
 bne fm1
 jmp fold
fsqr: jsr wipe
 stz FR+63
 ldx #0
fs1: lda mrl+1,x
 sta VJ
 lda mrh+1,x
 sta VJ+1
 jsr mrow
 inx
 cpx #31
 bne fs1
 asl FR
${P(63,e=>` rol FR+${e+1}`)}
 clc
${P(32,e=>` ldy FA+${e}
 lda FR+${2*e}
 adc SQL,y
 sta FR+${2*e}
 lda FR+${2*e+1}
 adc SQH,y
 sta FR+${2*e+1}`)}
fold: clc           ; the top half counts 38 times
${P(32,e=>` ldy FR+${32+e}
 lda FR+${e}
 adc M38L,y
 sta FR+${e}`)}
 lda #0
 adc #0
 sta CY
 clc
${P(31,e=>` ldy FR+${32+e}
 lda FR+${e+1}
 adc M38H,y
 sta FR+${e+1}`)}
 ldy FR+63
 lda M38H,y
 adc CY
 tay
 clc
 lda FR
 adc M38L,y
 sta FR
 lda FR+1
 adc M38H,y
 sta FR+1
 bcc fo3
 ldx #2
fo1: inc FR,x
 bne fo3
 inx
 cpx #32
 bne fo1
 clc
 lda FR
 adc #38
 sta FR
 bcc fo3
 inc FR+1
fo3: rts
fadd: clc
${P(32,e=>` lda FA+${e}
 adc FB+${e}
 sta FR+${e}`)}
fa1: bcs fa4
fa3: rts
fa4: ldx #0
 lda #38
fa2: clc
 adc FR,x
 sta FR,x
 bcc fa3
 lda #1
 inx
 cpx #32
 bne fa2
 ldx #0
 lda #38
 bra fa2
fsub: sec
${P(32,e=>` lda FA+${e}
 sbc FB+${e}
 sta FR+${e}`)}
 bcs fb3
fb0: ldx #0
 lda #38
 sta TMPA
fb2: sec
 lda FR,x
 sbc TMPA
 sta FR,x
 bcs fb3
 lda #1
 sta TMPA
 inx
 cpx #32
 bne fb2
 bra fb0
fb3: rts
slot: sta PA        ; A = slot number, PA = where it is
 lsr
 lsr
 lsr
 clc
 adc #>SLOT
 sta PA+1
 lda PA
 asl
 asl
 asl
 asl
 asl
 sta PA
 rts
loadA: jsr slot
 ldy #31
la1: lda (PA),y
 sta FA,y
 dey
 bpl la1
 rts
loadB: jsr slot
 ldy #31
lb1: lda (PA),y
 sta FB,y
 dey
 bpl lb1
 rts
keep: jsr slot
 ldy #31
ke1: lda FR,y
 sta (PA),y
 dey
 bpl ke1
 rts
vnext: clc
 lda VP
 adc #4
 sta VP
 bcc vm
 inc VP+1
vm: lda (VP)        ; run the little program at VP
 bne vm1
 rts
vm1: ldy #2
 lda (VP),y
 jsr loadA
 lda (VP)
 cmp #2
 beq vsq
 ldy #3
 lda (VP),y
 jsr loadB
 lda (VP)
 cmp #3
 beq vad
 cmp #4
 beq vsu
 jsr fmul
vout: ldy #1
 lda (VP),y
 jsr keep
 bra vnext
vad: jsr fadd
 bra vout
vsu: jsr fsub
 bra vout
vsq: ldy #3
 lda (VP),y
 sta REPS
vs1: ldx #31
vs2: lda FA,x
 sta FB,x
 dex
 bpl vs2
 jsr fsqr
 dec REPS
 beq vout
 ldx #31
vs3: lda FR,x
 sta FA,x
 dex
 bpl vs3
 bra vs1
do: sta VP
 sty VP+1
 jmp vm
finit: lda #>QFL
 sta P1L+1
 lda #>QFH
 sta P1H+1
 lda #>QGL
 sta P2L+1
 lda #>QGH
 sta P2H+1
 rts
; ==== points on the curve
${st(`pDbl`,`sqr A X;sqr B Y;sqr C Z;add C C C;add H A B;add t0 X Y;sqr t0 t0;sub E H t0;sub G A B;add F C G;mul X E F;mul Y G H;mul T E H;mul Z F G`)}
${st(`pAdd`,`sub t0 Y X;mul A t0 YM;add t0 Y X;mul B t0 YP;mul C T TD;add D Z Z;sub E B A;sub F D C;add G D C;add H B A;mul X E F;mul Y G H;mul T E H;mul Z F G`)}
${st(`pInv`,`sqr t0 Z;sqr t1 t0 2;mul t1 Z t1;mul t0 t0 t1;sqr t2 t0;mul t1 t1 t2;sqr t2 t1 5;mul t1 t2 t1;sqr t2 t1 10;mul t2 t2 t1;sqr t3 t2 20;mul t2 t3 t2;sqr t2 t2 10;mul t1 t2 t1;sqr t2 t1 50;mul t2 t2 t1;sqr t3 t2 100;mul t2 t3 t2;sqr t2 t2 50;mul t1 t2 t1;sqr t1 t1 5;mul zi t1 t0;mul ax X zi;mul ay Y zi`)}
grab: ldx #6        ; six bits of the scalar at SCP, 44 apart, starting at BI
 stz IDX
 lda BI
 sta TMPA
gr1: lda TMPA
 and #7
 tay
 lda bit1,y
 sta TL
 lda TMPA
 lsr
 lsr
 lsr
 tay
 lda IDX
 lsr
 sta IDX
 cpy #32
 bcs gr2
 lda (SCP),y
 and TL
 beq gr2
 lda IDX
 ora #32
 sta IDX
gr2: dex
 beq gr4
 clc
 lda TMPA
 adc #44
 sta TMPA
 bcc gr1
gr3: lsr IDX       ; past bit 255, so that bit is 0
gr4: rts
bit1: .byte 1,2,4,8,16,32,64,128
point: sta MP+1     ; add table point IDX; A = first page of the table
 lda IDX            ; 96 bytes each: IDX * 64 + IDX * 32
 stz MP
 lsr
 ror MP
 lsr
 ror MP
 sta TMPA           ; IDX * 64 in TMPA:MP
 lda TMPA
 lsr
 sta TL
 lda MP
 ror
 clc
 adc MP
 sta MP
 lda TMPA
 adc TL
 adc MP+1
 sta MP+1
 ldy #95
po1: lda (MP),y
 sta SLOT+${R.YP*32},y
 dey
 bpl po1
 lda #<pAdd
 ldy #>pAdd
 jmp do
base: sta SCP       ; scalar at A Y times the base point, packed into 32 bytes at FA
 sty SCP+1
 jsr finit
 ldx #127
ba1: stz SLOT,x
 dex
 bpl ba1
 inc SLOT+${R.Y*32}
 inc SLOT+${R.Z*32}
 lda #21
 sta RI
ba2: lda #<pDbl
 ldy #>pDbl
 jsr do
 jsr step2
 clc
 lda RI
 adc #22
 sta BI
 jsr grab
 lda #>COMB+$1800
 jsr point
 jsr step2
 lda RI
 sta BI
 jsr grab
 lda #>COMB
 jsr point
 dec RI
 bpl ba2
 lda #<pInv
 ldy #>pInv
 jsr do
 lda #${R.ax}
 jsr loadA
 jsr tidy
 lda FA
 pha
 lda #${R.ay}
 jsr loadA
 jsr tidy
 pla
 lsr
 bcc ba4
 lda FA+31
 ora #$80
 sta FA+31
ba4: rts
tidy: jsr ty1       ; bring FA below 2^255 - 19
ty1: sec
 lda FA
 sbc #$ed
 sta FR
 ldx #1
 ldy #30
ty2: lda FA,x
 sbc #$ff
 sta FR,x
 inx
 dey
 bne ty2
 lda FA+31
 sbc #$7f
 sta FR+31
 bcc ty4
 ldx #31
ty3: lda FR,x
 sta FA,x
 dex
 bpl ty3
ty4: rts
; ==== numbers modulo the group order, kept at FA
double: asl FA
${P(31,e=>` rol FA+${e+1}`)}
less: sec
${M(n,32).map((e,t)=>` lda FA+${t}
 sbc #${e}
 sta FR+${t}`).join(`
`)}
 bcs le2
 rts
le2:
${P(32,e=>` lda FR+${e}
 sta FA+${e}`)}
le1: rts
clrA: ldx #31
ca1: stz FA,x
 dex
 bpl ca1
 rts
modL: jsr clrA      ; the 64 bytes at HS, modulo the group order
 ldx #63
mo1: stx IDX        ; so anyone watching can see it move
 lda HS,x
 sta TMPA
 ldy #8
mo2: jsr double
 asl TMPA
 bcc mo3
 phx
 ldx #0
mo4: inc FA,x
 bne mo5
 inx
 bra mo4
mo5: plx
 jsr less
mo3: dey
 bne mo2
 dex
 bpl mo1
 rts
muladd: jsr clrA    ; SCK * SCA + SCR
 ldx #31
mu1: lda SCK,x
 sta TMPA
 stx IDX
 ldy #8
mu2: jsr double
 asl TMPA
 bcs mu7
 jmp mu3
mu7: clc
${P(32,e=>` lda FA+${e}
 adc SCA+${e}
 sta FA+${e}`)}
 jsr less
mu3: dey
 beq mu4
 jmp mu2
mu4: ldx IDX
 dex
 bmi mu5
 jmp mu1
mu5: clc
${P(32,e=>` lda FA+${e}
 adc SCR+${e}
 sta FA+${e}`)}
 jmp less
; ==== SHA-512 of LENL bytes at MBUF, answer at HS
sha: lda LENL
 sta MP
 clc
 lda LENL+1
 adc #>MBUF
 sta MP+1
 lda #$80
 sta (MP)
sp1: inc MP         ; zeros until the block has 16 bytes left
 bne sp2
 inc MP+1
sp2: lda MP
 and #127
 cmp #112
 beq sp3
 lda #0
 sta (MP)
 bra sp1
sp3: ldy #13
 lda #0
sp4: sta (MP),y
 dey
 bpl sp4
 lda LENL           ; length in bits, big end first
 asl
 sta TL
 lda LENL+1
 rol
 sta TMPA
 asl TL
 rol TMPA
 asl TL
 rol TMPA
 ldy #15
 lda TL
 sta (MP),y
 dey
 lda TMPA
 sta (MP),y
 lda MP
 ora #$7f
 sta SRC            ; last byte of the message
 lda MP+1
 sta SRC+1
 ldx #63
sp5: lda h0,x
 sta HS,x
 dex
 bpl sp5
 lda #<MBUF
 sta MP
 lda #>MBUF
 sta MP+1
block: ldy #127     ; flip each 8 bytes around
bl1: tya
 eor #7
 tax
 lda (MP),y
 sta W,x
 dey
 bpl bl1
 ldx #63
bl2: lda HS,x
 sta ST,x
 dex
 bpl bl2
 lda #<KTAB
 sta KP
 lda #>KTAB
 sta KP+1
 stz RN
round: lda RN
 and #15
 asl
 asl
 asl
 sta WX
 lda RN
 cmp #16
 bcs sched
 jmp mix
sched: lda WX       ; stretch the message: W[i] += s0(W[i+1]) + W[i+9] + s1(W[i+14])
 clc
 adc #8
 and #127
 tax
${P(8,e=>` lda W+${e},x
 sta T1+${e}`)}
${L(`T1`,1,0,1)}${L(`T1`,8)}${L(`T1`,7,1)} ldx WX
 clc
${P(8,e=>` lda W+${e},x
 adc V+${e}
 sta T2+${e}`)}
 lda WX
 clc
 adc #72
 and #127
 tax
 clc
${P(8,e=>` lda W+${e},x
 adc T2+${e}
 sta T2+${e}`)}
 lda WX
 clc
 adc #112
 and #127
 tax
${P(8,e=>` lda W+${e},x
 sta T1+${e}`)}
${L(`T1`,19,0,1)}${L(`T1`,61)}${L(`T1`,6,1)} ldx WX
 clc
${P(8,e=>` lda T2+${e}
 adc V+${e}
 sta W+${e},x`)}
mix: ${L(`ST+32`,14,0,1).trimStart()}${L(`ST+32`,18)}${L(`ST+32`,41)} ldx WX
 clc
${P(8,e=>` lda ST+${56+e}
 adc V+${e}
 sta T1+${e}`)}
 clc
${P(8,e=>` lda T1+${e}
 adc W+${e},x
 sta T1+${e}`)}
 ldy #0
 clc
${P(8,e=>` lda T1+${e}
 adc (KP),y
 sta T1+${e}
 iny`)}
${P(8,e=>` lda ST+${40+e}
 eor ST+${48+e}
 and ST+${32+e}
 eor ST+${48+e}
 sta V+${e}`)}
${at(`T1`,`V`)}${L(`ST`,28,0,1)}${L(`ST`,34)}${L(`ST`,39)}${P(8,e=>` lda V+${e}
 sta T2+${e}
 lda ST+${e}
 ora ST+${8+e}
 and ST+${16+e}
 sta U+${e}
 lda ST+${e}
 and ST+${8+e}
 ora U+${e}
 sta U+${e}`)}
${at(`T2`,`U`)} ldx #55
mx1: lda ST,x
 sta ST+8,x
 dex
 bpl mx1
${at(`ST+32`,`T1`)} clc
${P(8,e=>` lda T1+${e}
 adc T2+${e}
 sta ST+${e}`)}
 clc
 lda KP
 adc #8
 sta KP
 bcc mx2
 inc KP+1
mx2: inc RN
 lda RN
 cmp #80
 beq mx3
 jmp round
mx3: ldx #0         ; add this block to the running hash
mx4: clc
 ldy #8
mx5: lda HS,x
 adc ST,x
 sta HS,x
 inx
 dey
 bne mx5
 cpx #64
 bne mx4
 lda MP             ; was that the last block?
 ora #$7f
 cmp SRC
 bne mx6
 lda MP+1
 cmp SRC+1
 beq mx7
mx6: clc
 lda MP
 adc #128
 sta MP
 bcc mx8
 inc MP+1
mx8: jmp block
mx7: ldx #0         ; flip to the byte order everyone uses
mx9: txa
 eor #7
 tay
 lda HS,x
 sta MBUF,y
 inx
 cpx #64
 bne mx9
 dex
mxa: lda MBUF,x
 sta HS,x
 dex
 bpl mxa
 rts
h0: .byte ${r.flatMap(e=>M(e,8)).join(`,`)}
; ==== the signer
secret: lda #32     ; seed -> scalar and prefix
 sta LENL
 stz LENL+1
 ldx #31
se1: lda SEED,x
 sta MBUF,x
 dex
 bpl se1
 jsr sha
 ldx #31
se2: lda HS+32,x
 sta PRE,x
 lda HS,x
 sta SCK,x          ; the clamped scalar, before reduction
 stz HS+32,x
 dex
 bpl se2
 lda SCK
 and #$f8
 sta SCK
 sta HS
 lda SCK+31
 and #$3f
 ora #$40
 sta SCK+31
 sta HS+31
 jsr modL
 ldx #31
se3: lda FA,x
 sta SCA,x
 dex
 bpl se3
 rts
makekey: jsr secret ; public key at PUB
 lda #<SCK
 ldy #>SCK
 jsr base
 ldx #31
mk1: lda FA,x
 sta PUB,x
 dex
 bpl mk1
 rts
body: clc           ; copy the message after A bytes and hash it all
 sta MP
 adc MLEN
 sta LENL
 lda #0
 adc MLEN+1
 sta LENL+1
 lda #>MBUF
 sta MP+1
 lda #<MSG
 sta SRC
 lda #>MSG
 sta SRC+1
 lda MLEN
 sta HN
 lda MLEN+1
 sta HN+1
bo1: lda HN
 ora HN+1
 beq bo5
 lda (SRC)
 sta (MP)
 inc SRC
 bne bo2
 inc SRC+1
bo2: inc MP
 bne bo3
 inc MP+1
bo3: lda HN
 bne bo4
 dec HN+1
bo4: dec HN
 bra bo1
bo5: jmp sha
dosign: jsr secret  ; signature at RES: R then S
 ldx #31
si1: lda PRE,x
 sta MBUF,x
 dex
 bpl si1
 lda #32
 jsr body
 jsr modL
 ldx #31
si2: lda FA,x
 sta SCR,x
 dex
 bpl si2
 lda #<SCR
 ldy #>SCR
 jsr base
 ldx #31
si3: lda FA,x
 sta RES,x
 sta MBUF,x
 lda PUB,x
 sta MBUF+32,x
 dex
 bpl si3
 lda #64
 jsr body
 jsr modL
 ldx #31
si4: lda FA,x
 sta SCK,x
 dex
 bpl si4
 jsr muladd
 ldx #31
si5: lda FA,x
 sta RES+32,x
 dex
 bpl si5
 rts
`,lt={" ":0,"-":1,0:126,1:48,2:109,3:121,4:51,5:91,6:95,7:112,8:127,9:123,A:119,b:31,C:78,d:61,E:79,F:71,H:55,i:16,G:94,K:87,L:14,M:118,n:21,o:29,O:126,P:103,r:5,S:91,t:15,u:28,U:62,Y:59},z=(e,t)=>{for(let e of t)if(!(e in lt))throw Error(`no shape for `+e);return ut(e,t)},ut=(e,t)=>`${e}: .byte ${t.padEnd(16).split(``).map(e=>lt[e]).join(`,`)}`,{rom:dt,sym:B}=function(e,t=32768,n=32768){let r={},i=e.split(`
`).map((e,t)=>[e.replace(/;.*/,``).trim(),t+1]).filter(e=>e[0]),a,o,s=(e,t)=>{let n=0,i=1,a=0;e=e.trim(),/^[<>]/.test(e)&&(a=e[0],e=e.slice(1));for(let a of e.match(/[+-]|[^+-]+/g)||[]){if(a===`+`){i=1;continue}if(a===`-`){i=-1;continue}let e=a.trim(),o=/^\$/.test(e)?parseInt(e.slice(1),16):/^%/.test(e)?parseInt(e.slice(1),2):/^\d+$/.test(e)?+e:/^'.'$/.test(e)?e.charCodeAt(1):r[e];if(o===void 0){if(t)throw Error(`unknown `+e);o=65535}n+=i*o,i=1}return a===`<`?n&255:a===`>`?n>>8&255:n};for(let e=0;e<2;e++){a=new Uint8Array(t).fill(255),o=0;let c=n,l=e=>{a[c-n]=e,c++,o++};for(let[t,n]of i)try{let n=t,i;if(i=n.match(/^(\w+)\s*=\s*(.+)$/)){r[i[1]]=s(i[2],e);continue}for(;i=n.match(/^(\w+):\s*/);)r[i[1]]=c,n=n.slice(i[0].length);if(!n)continue;let[,a,o=``]=n.match(/^(\.?\w+)\s*(.*)$/),u=a.toUpperCase();if(u===`.ORG`){c=s(o,1);continue}if(u===`.BYTE`){for(let t of o.split(`,`))l(s(t,e)&255);continue}if(u===`.WORD`){for(let t of o.split(`,`)){let n=s(t,e);l(n&255),l(n>>8&255)}continue}if(u in ce&&!o){l(ce[u]);continue}if(u in le){let t=s(o,e)-(c+2);if(e&&(t<-128||t>127))throw Error(`branch too far`);l(le[u]),l(t&255);continue}if(i=u.match(/^BB([RS])([0-7])$/)){let[t,n]=o.split(`,`),r=s(n,e)-(c+3);if(e&&(r<-128||r>127))throw Error(`branch too far`);l((i[1]===`S`?143:15)|i[2]<<4),l(s(t,e)),l(r&255);continue}if(i=u.match(/^(RMB|SMB)([0-7])$/)){l((i[1]===`SMB`?135:7)|i[2]<<4),l(s(o,e));continue}let d=(t,n)=>{let r=s(n,e);l(t),l(r&255),l(r>>8&255)},f=(t,n)=>{l(t),l(s(n,e)&255)};if(u===`JSR`){d(32,o);continue}if(u===`JMP`){(i=o.match(/^\((.+),\s*x\)$/i))?d(124,i[1]):(i=o.match(/^\((.+)\)$/))?d(108,i[1]):d(76,o);continue}let p=se[u];if(!p)throw Error(`unknown instruction `+a);if(!o||/^a$/i.test(o)){l(p[I.ACC]);continue}if(o[0]===`#`){f(p[I.IMM],o.slice(1));continue}if(i=o.match(/^\((.+),\s*x\)$/i)){f(p[I.IZX],i[1]);continue}if(i=o.match(/^\((.+)\)\s*,\s*y$/i)){f(p[I.IZY],i[1]);continue}if(i=o.match(/^\((.+)\)$/)){f(p[I.IND],i[1]);continue}i=o.match(/^(.+?)\s*(?:,\s*([xy]))?$/i);let m=(i[2]||``).toLowerCase(),h=s(i[1],e),g=m===`x`?I.ZPX:m===`y`?I.ZPY:I.ZP,_=m===`x`?I.ABX:m===`y`?I.ABY:I.ABS;if(h<256&&p[g]!==void 0)f(p[g],i[1]);else if(p[_]!==void 0)d(p[_],i[1]);else throw Error(`bad mode`)}catch(e){throw Error(`line ${n}: ${t}
${e.message}`)}}return{rom:a,sym:r,used:o}}(`
KEYS = $7F00
BTNS = $7F01
GPIO = $7F02
LOCK1 = $7F03
SAFE = $4000
T = $10
RAW = $11
CNT = $12
EV = $13
BRAW = $14
BEV = $15
MODE = $16
TMR = $17
AGE = $18
P = $19      ; pointer
NUM = $1b    ; 16 bit number
DIV = $1d
REM = $1f
Q = $21
POS = $23
CRC = $24    ; 4 bytes
I = $28
LEN = $29
TICK = $2a
BUF = $30
SHW = $40
DIG = $0200
JOB = $fb
PROG = $fc

FB = $50
P1L = $70
P1H = $72
P2L = $74
P2H = $76
CY = $78
TL = $79
RI = $7a
VP = $7b
REPS = $7d
VJ = $7e
FR = $80
FA = $c0
PA = $e0
PD = $e4
BI = $e6
TMPA = $e7
IDX = $e8
MP = $ea
HN = $ec
KP = $ee
RN = $f0
WX = $f1
PC10 = $f2
PC1 = $f3
LENL = $f4
SRC = $f6
SCP = $f8
BUSY = $fa
ST = $80
U = $c0
V = $c8
T1 = $50
T2 = $58
W = $0280
HS = $1000
SEED = $1040
PUB = $1060
SCA = $1080
PRE = $10a0
SCR = $10c0
SCK = $10e0
MBUF = $1100
SLOT = $0300
MSG = $2000
MLEN = $2800   ; two bytes, then where the signer's address goes
RES = $2810
COMB = $c000
QFL = $f000
QFH = $f200
QGL = $f400
QGH = $f600
M38L = $f800
M38H = $f900
SQL = $fa00
SQH = $fb00
KTAB = $fc00
.org $8000
start: sei
 cld
 ldx #$ff
 txs
 stz GPIO
 bit BTNS
 bmi hold     ; the alarm is on: touch nothing, wait for a power cut
 lda #$aa     ; can memory remember?
 sta $0100
 lda #$55
 sta $01ff
 cmp $01ff
 bne start
 lda $0100
 cmp #$aa
 bne start
 ldx #0
zero: stz $00,x
 stz DIG,x
 inx
 bne zero
 dec RAW
 jsr setup
 ldx #15      ; light every stroke, one digit at a time
b1: lda #$ff
 sta BUF,x
 jsr flush
 dex
 bpl b1
 ldx #15
b2: stz BUF,x
 jsr flush
 dex
 bpl b2
 lda #0
 jsr title
main: jsr keys
 jsr event
 lda JOB
 cmp #$5a    ; someone left a transaction in memory
 bne m0
 jsr sign
m0:
 inc AGE
 lda AGE
 and #63
 bne m1
 jsr setup    ; remind the screen how to behave, in case a wire came out
m1: lda TMR
 beq m2
 dec TMR
 ldx #2
 jsr wait
 bra main
m2: lda MODE
 asl
 tax
 jsr step
 jsr flush
 bra main
hold: bra hold
step: jmp (steps,x)
steps: .word sType,sCount,sSnake,sPrime

; ---- the screen
sb: sta T
${` asl T
 lda #$dc
 adc #0
 sta GPIO
 ora #2
 sta GPIO
`.repeat(8)} rts
latch: lda #$fc
 sta GPIO
 lda #$dc
 sta GPIO
 rts
both: sta Q   ; register X gets A on both drivers
 txa
 jsr sb
 lda Q
 jsr sb
 txa
 jsr sb
 lda Q
 jsr sb
 bra latch
setup: lda #$dc
 sta GPIO
 ldx #15
 lda #0
 jsr both
 ldx #9
 lda #0
 jsr both
 ldx #11
 lda #7
 jsr both
 ldx #10
 lda #9
 jsr both
 ldx #12
 lda #1
 jsr both
 ldx #15
se: lda BUF,x
 eor #$ff
 sta SHW,x
 dex
 bpl se
flush: phx
 ldx #7
f1: lda BUF,x
 cmp SHW,x
 bne f2
 lda BUF+8,x
 cmp SHW+8,x
 beq f3
f2: txa
 inc a
 jsr sb
 lda BUF+8,x
 sta SHW+8,x
 jsr sb
 txa
 inc a
 jsr sb
 lda BUF,x
 sta SHW,x
 jsr sb
 jsr latch
f3: dex
 bpl f1
 plx
 rts
clear: ldx #15
cl: stz BUF,x
 dex
 bpl cl
 rts
show: sta P    ; text at A (low) Y (high)
 sty P+1
 ldy #15
sh: lda (P),y
 sta BUF,y
 dey
 bpl sh
 jmp flush
title: sta MODE
 asl
 tax
 lda names,x
 ldy names+1,x
 jsr show
 lda #24
 sta TMR
 stz LEN
 stz POS
 stz NUM
 stz NUM+1
 ldx #15
ti: stz DIG,x
 dex
 bpl ti
 rts
wait: ldy #0
wa: dey
 bne wa
 dex
 bne wait
 rts

; ---- keys and buttons
keys: lda #$ff
 sta EV
 ldx #3
k1: lda rows,x
 sta GPIO
 lda KEYS
 and #$0f
 cmp #$0f
 bne k2
 dex
 bpl k1
 lda #$ff
 bra k4
k2: sta T
 txa
 asl
 asl
k3: lsr T
 bcc k4
 inc a
 bra k3
k4: ldx #$dc
 stx GPIO
 cmp RAW
 beq k5
 sta RAW
 stz CNT
 bra k6
k5: lda CNT
 bne k6
 inc CNT
 lda RAW
 sta EV
k6: lda BTNS
 and #$1f
 tax
 eor BRAW
 stx BRAW
 and BRAW
 sta BEV
 rts
event: lda BEV
 beq e5
 lsr
 bcc ev1
 jmp ok
ev1:
 lsr
 bcs next
 lsr
 bcs back
 lsr
 bcc ev2
 jmp lock
ev2:
 lsr
 bcc e5
 jmp steal
e5: ldx EV
 bmi e6
 lda MODE
 beq e7
 lda #0       ; any key takes you back to typing
 jsr title
e7: lda TMR
 beq e8
 stz TMR
 jsr clear
e8: lda LEN
 bne e8b
 jsr clear
e8b: lda LEN
 cmp #16
 bcs e9
 inc LEN
e9: ldx EV
 ldy #0
ea: lda BUF+1,y
 sta BUF,y
 lda DIG+1,y
 sta DIG,y
 iny
 cpy #15
 bne ea
 lda map,x
 sta DIG+15
 tax
 lda font,x
 sta BUF+15
 jmp flush
e6: rts
next: lda MODE
 inc a
 and #3
 jmp title
back: lda MODE
 ora TMR
 bne bk
 ldx #14
ba: lda BUF,x
 sta BUF+1,x
 lda DIG,x
 sta DIG+1,x
 dex
 bpl ba
 stz BUF
 stz DIG
 lda LEN
 beq bb
 dec LEN
bb: jmp flush
bk: lda #0
 jmp title
lock: lda #$42
 sta SAFE
 sta LOCK1    ; from here on the hardware says no
 lda #<tLock
 ldy #>tLock
say: jsr show
 lda #40
 sta TMR
 rts
steal: lda #$66
 sta SAFE     ; with the lock closed this trips the alarm
 bit BTNS
 bpl st
 jmp hold
st: lda #<tOpen
 ldy #>tOpen
 bra say

; ---- ENTER: a CRC-32 fingerprint of the digits typed
ok: lda LEN
 bne o1
 rts
o1: lda #$ff
 sta CRC
 sta CRC+1
 sta CRC+2
 sta CRC+3
 sec
 lda #16
 sbc LEN
 tax
o2: lda DIG,x
 eor CRC
 sta CRC
 ldy #8
o3: lsr CRC+3
 ror CRC+2
 ror CRC+1
 ror CRC
 bcc o4
 lda CRC+3
 eor #$ed
 sta CRC+3
 lda CRC+2
 eor #$b8
 sta CRC+2
 lda CRC+1
 eor #$83
 sta CRC+1
 lda CRC
 eor #$20
 sta CRC
o4: dey
 bne o3
 inx
 cpx #16
 bne o2
 lda #<tHash
 ldy #>tHash
 jsr show
 ldx #3
 ldy #0
o5: lda CRC,x
 eor #$ff
 pha
 lsr
 lsr
 lsr
 lsr
 jsr hex
 pla
 and #15
 jsr hex
 dex
 bpl o5
 lda #255
 sta TMR
 stz LEN
 jmp flush
hex: phx
 tax
 lda font,x
 sta BUF+8,y
 iny
 plx
 rts

; ---- mode 0: typing
sType: lda LEN
 bne ty
 inc POS
 lda POS
 and #16      ; a blinking dash while it waits
 beq t2
 lda #1
t2: jsr blank
ty: ldx #1
 jmp wait
blank: pha
 jsr clear
 pla
 sta BUF+15
 rts

; ---- mode 1: count
sCount: ldx #15
c1: lda DIG,x
 inc a
 cmp #10
 bcc c2
 stz DIG,x
 dex
 bpl c1
 bra c3
c2: sta DIG,x
c3: jsr clear
 ldx #0
c4: lda DIG,x  ; skip zeros on the left
 bne c5
 inx
 cpx #15
 bne c4
c5: lda DIG,x
 tay
 lda font,y
 sta BUF,x
 inx
 cpx #16
 bne c5
 rts

; ---- mode 2: a snake that runs around the edge
sSnake: jsr clear
 lda POS
 inc a
 cmp #36
 bcc s1
 lda #0
s1: sta POS
 ldx #5
s2: jsr seg
 dec a
 bpl s3
 lda #35
s3: dex
 bne s2
 ldx #1
 jmp wait
seg: pha
 tay
 lda place,y
 pha
 lda stroke,y
 ply
 ora BUF,y
 sta BUF,y
 pla
 rts

; ---- mode 3: hunt for primes, one division per turn
sPrime: lda NUM
 ora NUM+1
 bne p1
 lda #2
 sta NUM
 bra found
p1: lda POS
 bne p2
 lda NUM      ; next candidate
 lsr
 bcs p0
 inc NUM
 bra pn
p0: clc
 lda NUM
 adc #2
 sta NUM
 bcc pn
 inc NUM+1
 bne pn
 stz NUM
pn: lda #3
 sta I
 sta POS
p2: lda I
 sta DIV
 stz DIV+1
 jsr divide
 lda Q+1
 bne p3
 lda Q        ; divisor is past the square root
 cmp I
 bcc found
p3: lda REM
 beq p4
 clc
 lda I
 adc #2
 sta I
 bcs found
 rts
p4: stz POS
 rts
found: stz POS
 lda #<tPrime
 ldy #>tPrime
 sta P
 sty P+1
 ldy #7
fo: lda (P),y
 sta BUF,y
 dey
 bpl fo
 lda NUM
 pha
 lda NUM+1
 pha
 ldx #15
f5: phx
 lda #10
 sta DIV
 stz DIV+1
 jsr divide
 plx
 ldy REM
 lda font,y
 sta BUF,x
 lda Q
 sta NUM
 lda Q+1
 sta NUM+1
 ora Q
 beq f6
 dex
 bra f5
f6: dex
 cpx #8
 bcc f7
 stz BUF,x
 bra f6
f7: pla
 sta NUM+1
 pla
 sta NUM
 rts
divide: lda NUM ; Q = NUM / DIV, REM = what is left
 sta Q
 lda NUM+1
 sta Q+1
 stz REM
 stz REM+1
 ldx #16
d1: asl Q
 rol Q+1
 rol REM
 rol REM+1
 sec
 lda REM
 sbc DIV
 tay
 lda REM+1
 sbc DIV+1
 bcc d2
 sta REM+1
 sty REM
 inc Q
d2: dex
 bne d1
 rts

; ---- sign the transaction in memory with a fresh key, then forget the key
sign: lda #$5b
 sta JOB
 stz PROG
 stz MODE
 stz LEN
 lda #<tSign
 ldy #>tSign
 jsr show
 jsr makekey
 ldy #0
 ldx MLEN+2         ; the board's own address goes into the message, where asked
sg1: lda PUB,y
 sta MSG,x
 inx
 iny
 cpy #32
 bne sg1
 jsr dosign
 lda #0
 ldx #127
sg2: sta SCA,x
 dex
 bpl sg2
 ldx #31
sg3: sta SEED,x
 dex
 bpl sg3
 lda #$5c
 sta JOB
 lda #<tDone
 ldy #>tDone
 jsr show
 lda #255
 sta TMR
 rts
step2: inc PROG    ; 88 of these per signature
 ldx PROG
 lda pct,x
 pha
 lsr
 lsr
 lsr
 lsr
 beq sg4
 tax
 lda font,x
sg4: sta BUF+14
 pla
 and #15
 tax
 lda font,x
 sta BUF+15
 jmp flush
pct: .byte ${[...Array(89)].map((e,t)=>`$`+Math.min(99,Math.floor(t*100/88))).join(`,`)}
${ct}
codeend:
rows: .byte $d8,$d4,$cc,$5c
map: .byte 1,2,3,10,4,5,6,11,7,8,9,12,14,0,15,13
font: .byte ${[...`0123456789AbCdEF`].map(e=>lt[e]).join(`,`)}
names: .word tType,tCount,tSnake,tPrime
${z(`tType`,`     brEAd`)}
${z(`tCount`,`     Count`)}
${z(`tSnake`,`     SnAKE`)}
${z(`tPrime`,`PriME`)}
${z(`tLock`,`     LoCKEd`)}
${z(`tOpen`,`    not LoCKEd`)}
${z(`tHash`,`HASH`)}
${z(`tSign`,`SiGn`)}
${z(`tDone`,`     SiGnEd`)}
place: .byte ${[...Array(36)].map((e,t)=>t<16?t:t<18?15:t<34?33-t:0).join(`,`)}
stroke: .byte ${[...Array(36)].map((e,t)=>t<16?64:t<17?32:t<18?16:t<34?8:t<35?4:2).join(`,`)}
lastbyte:
${function(){let e=(e,t)=>[...Array(e)].map((e,n)=>t(n)),t=e=>e*e>>2;return`.org COMB
${N(function(){let e=[],t=nt;for(let n=0;n<264;n++)e.push(t),t=tt(t,t);let n=[];for(let t of[0,22])for(let r=0;r<64;r++){let i=[0n,1n];for(let n=0;n<6;n++)r>>n&1&&(i=tt(i,e[44*n+t]));n.push(...M(j(i[1]+i[0]),32),...M(j(i[1]-i[0]),32),...M(2n*et*i[0]%k*i[1]%k,32))}return n}())}
.org QFL
${N(e(512,e=>t(e)&255))}
.org QFH
${N(e(512,e=>t(e)>>8&255))}
.org QGL
${N(e(512,e=>t(e-255)&255))}
.org QGH
${N(e(512,e=>t(e-255)>>8&255))}
.org M38L
${N(e(256,e=>e*38&255))}
.org M38H
${N(e(256,e=>e*38>>8))}
.org SQL
${N(e(256,e=>e*e&255))}
.org SQH
${N(e(256,e=>e*e>>8))}
.org KTAB
${N(it.flatMap(e=>M(e,8)))}
`}()}
.org $fffa
.word start,start,start
`),V=new t(dt,(Math.random()*2**31|1)>>>0);V.home=B.main;const en=/* @__PURE__ */ new Uint8Array(16),tn=new Uint32Array(V.n);let nn=!1,rn=0,H=0,U=0,W=0,an=``,on=0,sn=0;const cn=[`VP`,`REPS`,`RI`,`RN`,`IDX`,`HN`,`MP`,`TMPA`].map(e=>B[e]),ln=B.JOB,un=B.PROG;let G=!1,K=0,q=performance.now(),dn=0,er=0,J=q,tr=0;const Y=e=>V.on?V.val[V.node[V.pin[e]]]:0,nr=new MessageChannel;nr.port1.onmessage=()=>{V.on&&!G?rr():setTimeout(rr,6)};const X=[];let Z=null,Q=0,$=0;function rr(){let e=performance.now(),t=Math.min(60,e-q);if(q=e,V.on){let n=(G?2.2:38e4)*12/1e3;K=Math.min(K+t*n,n*60),function(){let e=V.cycles||0;Z?(Z.up&&e-Z.at>12e3||e<Z.at)&&(Z.t===`k`?V.keys=0:V.btn=0,V.touch(),Z=null,Q=e):X.length&&(e-Q>5e3||e<Q)&&(Z=X.shift(),Z.at=e,Z.t===`k`?V.keys=1<<Z.n:V.btn=1<<Z.n,V.touch())}();let r=nn&&rn===91&&!G&&!V.rst&&!V.out.includes(1),i=e+11,a=0;for(;K>=1;)if(r&&V.sprint===0&&(V.sprint=2e4),V.tick(),K--,!(++a&127)&&performance.now()>i){K=0;break}}e-dn>32&&(dn=e,function(e){let t=new Uint16Array(E.length),n=/* @__PURE__ */ new Map;for(let e=0;e<E.length;e++){let r=V.node[E[e].pa];V.out[e]||(n.has(r)||(n.set(r,Math.min(65535,V.tog[r]-tn[r])),tn[r]=V.tog[r]),t[e]=n.get(r))}e-J>400&&(tr=Math.max(0,V.cycles-er)/(e-J)*1e3,er=V.cycles,J=e);let r=V.beat,i=V.cycles,a=i-Math.max(r,0),o=`off`;V.on&&(o=Y(`U38.5`)?`alarm`:V.dull&&!G?`still`:r<0?i>11e4?`lost`:`boot`:a>3e4?`lost`:`run`),e-(V.seen||0)>300&&V.ticks-V.tw>12e3&&(V.dull=(i-V.cw)/((V.ticks-V.tw)/6)<.4&&i>=V.cw,V.cw=i,V.tw=V.ticks,V.seen=e);let s=V.on?V.ram[ln]:0;if(s===91&&(o===`run`||o===`lost`)){V.ram[un]!==H&&(H=V.ram[un],U=i);let e=V.cpu.pc,t=cn.map(e=>V.ram[e]).join();t===an?sn++:(an=t,on=i,sn=0),W=e<32768||e>=B.codeend?W+1:0,o=W>3||sn>6&&i-on>15e4||i-U>17e5||i<U||H>88?`lost`:`sign`}s===92&&rn===91&&postMessage({done:{pub:V.ram.slice(B.PUB,B.PUB+32),sig:V.ram.slice(B.RES,B.RES+64),msg:V.ram.slice(B.MSG,B.MSG+$)}}),s===92&&(V.ram[ln]=0),rn=s,postMessage({prog:H/88,act:t,scr:V.screen(en).slice(),led:[+!!V.on,Y(`U37.5`),Y(`U37.9`),Y(`U38.5`)],state:o,rate:tr,slow:G,out:V.out.slice(),pc:V.cpu.pc,load:0},[t.buffer])}(e)),nr.port2.postMessage(0)}onmessage=({data:[e,t,n]})=>{if(e===`power`)V.power(t),X.length=0,Z=null,Q=0,V.keys=V.btn=0,er=V.cycles||0,J=performance.now(),tr=0,V.dull=!1,V.cw=0,V.tw=V.ticks;else if(e===`pull`)V.out[t]=+!!n,V.wire();else if(e===`all`)V.out.fill(0),V.wire();else if(e===`down`)V.on&&X.length<24&&X.push({t,n,up:!1});else if(e===`up`){let e=[Z,...X].filter(e=>e&&e.t===t&&e.n===n).pop();e&&(e.up=!0)}else e===`reset`?V.rst=t:e===`sign`?V.on&&(V.ram.set(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(32)),B.SEED),V.ram.set(t,B.MSG),$=t.length,V.ram[B.MLEN]=$&255,V.ram[B.MLEN+1]=$>>8,V.ram[B.MLEN+2]=n,V.ram[ln]=90,H=0,W=0,U=V.cycles):e===`fast`?nn=t:e===`slow`&&(G=t,K=0)},rr();