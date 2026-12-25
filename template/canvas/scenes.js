const starts=[0,5.507,8.242,12.471,15.693,22.144,26.976,32.933,36.181,44.325,data.cues?.['59.84']??53.903];
const demoDur=data.demoDur??1.22;
const switchAt=data.cues?.['56']??(data.demo[0]+demoDur);
if(data.demo.length && (data.demo.length!==2 || !data.demo.every(Number.isFinite) || !Number.isFinite(demoDur) || demoDur<=0 ||
    !Number.isFinite(switchAt) || !Number.isFinite(starts[10]) || data.demo[0]<starts[9] || data.demo[0]+demoDur>switchAt ||
    switchAt>data.demo[1] || data.demo[1]+demoDur>starts[10]))throw Error('Periksa demo, demoDur dan cues 56/59.84 di assets/timing.json');
const headings=['Rekaman berdesis?','Mikrofon baru?','Audacity','Masukkan rekaman.','Cari jeda tanpa ucapan.','Buka Noise Reduction.','Ambil profil desis.','Pilih seluruh rekaman.','Coba dulu, baru terapkan.','Dengarkan bedanya.','Pertahankan suara asli.'];
function subtitles(t){
  if(data.demo.some(d=>t>=d&&t<d+demoDur))return;
  const row=data.lines.findLast(r=>r[0][0]<=t);if(!row)return;
  if(data.demo.some(d=>row[0][0]<d && t>=d+demoDur))return;
  let size=54,widths,total;
  do{
    ctx.font='700 '+size+'px Poppins,Arial,sans-serif';
    widths=row.map(a=>ctx.measureText(a[1]).width+19);
    total=widths.reduce((a,b)=>a+b,0)-19;
    if(total<=1728)break;
    if(--size<40)throw Error('Pecah grup subtitle di '+row[0][0]+' detik');
  }while(true);
  let x=960-total/2;
  row.forEach(([at,s],i)=>{const active=t>=at&&(!row[i+1]||t<row[i+1][0]);txt(s,x,969-(active?4:0),size,active?lime:paper);x+=widths[i]});
}
function draw(t){
  const n=starts.findLastIndex(v=>v<=t),u=t-starts[n],entrance=ease(u/.46),a=data.cues;
  box(0,0,1920,1080,0,ink);for(let i=0;i<43;i++)for(let j=0;j<17;j++)dot(36+44*i,172+43*j,1.35,'#2a382e');logo(t);
  if(n>=3&&n<=8)txt('Simulasi antarmuka',960,94,30,muted,600,'center');
  if(n<3||n===10){
    const [one,two,note]=[['Rekaman','berdesis?',''],['Kurangi','desis.','Tanpa mikrofon baru.'],['Cukup pakai','Audacity.','Editor audio gratis'],['Jangan','berlebihan.','Dengarkan dulu sebelum klik OK.']][n===10?3:n];
    txt(n===10?'TIPS TERAKHIR':'STUDIO   /   AUDIO',100,303,33,lime,500);
    txt(one,100-860*(1-entrance),482,152,paper,900,'left',960);txt(two,100-860*(1-ease((u-.12)/.47)),648,155,lime,900,'left',952);
    if(note)txt(note,105,769,48,paper,600,'left',930);else{wave(103,772,820,110,t,clamp(t/5.2));box(392,704,72,132,8,'#ff765033');line(392,704,392,836,orange,4);line(464,704,464,836,orange,4);txt('desis di jeda',428,902,34,orange,700,'center');cursor(428,772,t,2.5)}
    const spin=n===0?t:n<3?starts[1]:starts[10];group(1432+550*(1-entrance),473+11*Math.sin(2*spin),.96+.04*Math.sin(spin),()=>tape(spin),-.16+.05*Math.cos(1.8*spin));
    if(n===10){const over=ease((t-54.7)/1.6),back=ease((t-57.2)/1.3),v=12+12*over*(1-back);box(100,842,760,14,7,muted);box(100,842,760*(v/24),14,7,v>16?orange:lime);dot(100+760*(v/24),849,24,v>16?orange:lime);txt(Math.round(v)+' dB',900,862,42,v>16?orange:lime,800);txt(v>16?'terlalu tinggi':'nilai contoh',100,910,34,muted,600)}
  }else{
    txt(n===9?'A / B':'0'+(n-2)+' / 06',100,293,46,lime,500);txt(headings[n],392,293+48*(1-entrance),91,paper,900,'left',1420);
    group(960,600+48*(1-entrance),.97+.03*entrance+.019*Math.sin(u*.81),()=>{
      if(n===3||n===4||n===7){
        box(-792,-205,1584,423,26,panel);txt('01   /   Rekaman.wav',-727,-132,32,paper,500);txt('MONO    48 kHz',728,-132,27,muted,500,'right');
        const drag=ease((t-21.05)/.75),full=ease((t-34.175)/.32),w=n===7?full*1440:n===4?72*drag:0;
        if(w)box(n===4?-214:-720,-82,w,239,4,'#526642');
        if(t>14.27){line(-720,-92,720,-92,'#526642',3);for(let i=0;i<=12;i++){const x=-720+i*120;line(x,-92,x,-78,muted,2);txt(String(i*5),x,-104,22,muted,600,'center')}wave(-720,37,1440,206,t,n===3?ease((t-14.27)/.92):0)}
        if(n===3){const k=ease((u-.25)/1.5);if(t<14.38){box(-740+503*k,-148+110*k,475,125,14,paper);txt('Rekaman.wav',-500+503*k,-68+110*k,49,ink,800,'center')}cursor(-404+503*k,-50+110*k,t,14.27)}
        if(n===4){const q=ease((u-.3)/2.2);box(-222,-96,88,267,9,'#c2fa6624');line(-214,-84,-214,160,lime,4);line(-142,-84,-142,160,lime,4);txt('Desis saja',-178,196,35,lime,700,'center');cursor(341-555*q+72*drag,99,t,21.272)}
        if(n===7){for(const [x,s] of [[-163,'Ctrl'],[26,'A']]){box(x,-192,142,88,12,full?lime:paper);txt(s,x+71,-132,44,ink,900,'center')}}
      }else if(n===5){
        box(-720,218,1440,58,12,panel);box(-214,218,72,58,12,'#526642');wave(-720,247,1440,42,t,0);box(238,224,462,46,10,panel);txt('Area desis tetap terpilih',690,259,34,lime,700,'right');
        let x=-794,y=197,click=0;
        for(const [label,Y,T] of [['Effect',-151,22.837],['Noise Removal and Repair',-5,24.457],['Noise Reduction',141,26.274]]){
          const X=Y*1.72,k=ease((t-T+.59)/.59);x+=(X+202-x)*k;y+=(Y-y)*k;
          if(t>=T)click=T;box(X-462,Y-57,924,114,16,t>=T?lime:panel);txt(label,X,Y+18,51,t>=T?ink:paper,700,'center');
        }cursor(x,y+24,t,click);
      }else if(n===6||n===8){
        box(-647,-221,1294,453,28,paper);txt('Noise Reduction',-575,-136,53,ink,900);txt(n===6?'STEP 1':'STEP 2',573,-138,33,ink,500,'right');
        if(n===6){wave(-558,-9,1116,121,t,ease((t-28.524)/2.4));box(-367,85,734,102,14,ink);txt(t<28.524?'Get Noise Profile':'Profil desis tersimpan',0,153,45,t<28.524?paper:lime,700,'center');cursor(519-351*ease(u/1.54),-174+311*ease(u/1.54),t,28.524)}
        else{const q=ease((t-(a?.[45.96]??39.628)+1.43)/1.43),v=ease((t-39.75)/.72),z=ease((t-42.8)/1.057);box(-558,-24,787,13,6,muted);dot(-460+99*q,-17,25,ink);txt(Math.round(6+6*q)+' dB',531,4,63,ink,800,'right');txt('nilai contoh',531,48,30,'#526642',600,'right');
          for(const [x,l,c] of [[-389,'Preview',40.474],[389,'OK',43.857]]){box(x-166,85,332,102,14,t>=c?'#436322':ink);txt(l,x,153,45,paper,700,'center')}
          cursor(-460+99*q+778*z,-17+161*v,t,z===1?43.857:40.474)}
      }else if(data.demo.length){const b=t>=switchAt,d=data.demo[b?1:0];txt(b?'Sesudah':'Sebelum',-810,-70,100,b?lime:orange,900);txt('skala sama',810,-77,42,muted,600,'right');wave(-805,71,1610,202,t,clamp((t-d)/demoDur));txt('Simulasi antarmuka',805,235,28,muted,600,'right')}
    });
  }
  subtitles(t);
}
