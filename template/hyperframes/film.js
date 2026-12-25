const tl=gsap.timeline({paused:true}),mint='#63eddc',salmon='#ff936c';
const seconds=window.videoDuration;
const cue=(key,fallback)=>data.cues?.[key]??fallback;
const demoDur=data.demoDur??1.22;
const T=[0,cue(6.26,5.507),cue(9.4,8.242),cue(14.34,12.471),cue(18.24,15.693),cue(25.66,22.144),cue(31.26,26.976),cue(38.36,32.933),cue(42.1,36.181),cue(51.66,44.325),cue(56,49.4),cue(59.84,53.903),seconds];
const selectAll=cue(39.74,34.175),slider=cue(45.96,39.628),preview=cue(47.06,40.474),ok=cue(50.98,43.857);
if(data.demo.length!==2 || !Number.isFinite(demoDur) || demoDur<=0 || data.demo.some((t,i)=>!Number.isFinite(t)||t<T[i+9]||t+demoDur>T[i+10]))throw Error('Periksa demo, demoDur dan cues 56/59.84');
if(!(T[7]<=selectAll && selectAll<T[8] && T[8]<slider && slider<preview && preview<ok && ok<T[9]))throw Error('Periksa urutan Ctrl+A, slider, Preview dan OK');
const titles=['Rekaman|berdesis?','Kurangi|desis','Cukup pakai|Audacity.','Masukkan rekaman','Cari jeda tanpa ucapan','Blok desis saja, lalu buka efek','Ambil profil desis dulu','Pilih seluruh rekaman','Dengarkan dulu, baru terapkan','Sebelum','Sesudah','Jangan berlebihan'];
const wave=()=>`<div class="bar">${data.peaks.map((a,i)=>`<i style="height:${Math.min(99,a*160+13*(1+.33*Math.sin(i*1.9)))}%;background:${a>.02?mint:salmon}"></i>`).join('')}<b class="needle"></b></div>`;
const desk=(title,content)=>`<div class="desk"><div class="head">${title}<small>48 kHz &nbsp; MONO</small></div>${content}</div>`;
const pointer='<svg class="pointer" viewBox="0 0 80 95"><path d="M5 6L16 78L31 59L52 90L68 80L48 49L75 45Z" fill="#fff5da" stroke="#0a111b" stroke-width="6"/></svg>';
function scene(n,title){
 if(title.includes('|'))return `<small>STUDIO &nbsp; / &nbsp; AUDIO</small><h1>${title.replace('|','<br><em>')}</em></h1><div class="disc"><b><span>MIC CHECK</span></b></div>`;
 let ui='';
 if([3,4,7].includes(n))ui=desk('Rekaman.wav',wave()+(n===3?'<div class="file">Rekaman.wav</div>':'<div class="region"></div>')+(n===4?'<div class="tag">Desis saja</div>':'')+(n===7?'<div class="key">Ctrl + A</div><div class="note">seleksi kecil: contoh desis</div>':''));
 if(n===5)ui='<div class="strip">area desis tetap terpilih</div><div class="menu">'+['Effect','Noise Removal and Repair','Noise Reduction'].map((s,i)=>`<div class="item" style="margin-left:${i*142}px">${s}</div>`).join('')+'</div>';
 if(n===6)ui=desk('Noise Reduction','<div class="note" style="position:static">Langkah 1 — dari contoh desis saja</div><div style="height:103px;overflow:hidden;display:grid;align-content:center;margin-top:14px">'+wave()+'</div><div class="action middle">Get Noise Profile</div><div class="status">supaya Audacity tahu suara yang dihilangkan</div>');
 if(n===8)ui=desk('Noise Reduction','<div class="note" style="position:static">Noise reduction (dB)</div><div class="slider"><div class="knob"></div></div><div class="number">6 dB</div><div class="example">nilai contoh</div><div class="action">Preview</div><div class="action ok">OK</div>');
 if(n===9||n===10)ui=desk(n===9?'Rekaman.wav — tanpa reduksi':'Rekaman.wav — setelah Noise Reduction',wave()+'<div class="note">skala waveform sama untuk keduanya</div>');
 if(n===11)ui=desk('Pengurangan noise','<div class="slider wide"><div class="knob"></div></div><div class="number">12 dB</div><div class="warn">terlalu tinggi: suara seperti robot</div><div class="reminder">Dengarkan dulu sebelum klik OK</div>');
 return `<h2>${title}</h2>${ui}${[3,4,5,6,8,11].includes(n)?pointer:''}`;
}
titles.forEach((title,n)=>{
 if(T[n]>=seconds)return;
 const s=document.createElement('section'),a=T[n],d=Math.min(seconds,T[n+1])-a;
 s.id='shot'+n;s.innerHTML=scene(n,title);if(title.includes('|'))s.className='intro';document.querySelector('#stage').append(s);
 const el=k=>s.querySelector(k);
 if(n)tl.set(s,{autoAlpha:1},a);
 tl.set(s,{autoAlpha:0},a+d);
 tl.fromTo(el('h1,h2'),{x:n?-165:0,opacity:n ? .7 : 1},{x:0,opacity:1,duration:.46,ease:'power3.out'},a);

 if(el('.disc')){
  tl.fromTo(el('.disc'),{x:n?380:0,scale:n?.67:.92},{x:0,scale:1,duration:.65,ease:'back.out(1.15)'},a);
  tl.to(el('.disc'),{rotation:d*78,duration:d,ease:'none'},a);
 }
 if(el('.desk'))tl.fromTo(el('.desk'),{y:36,opacity:.75},{y:0,opacity:1,duration:.4},a).to(el('.desk'),{scale:1.04,duration:d-.42,ease:'power1.inOut'},a+.41);
 if(el('.pointer'))tl.set(el('.pointer'),{x:1410,y:571},a);
 function click(t,x,y,target){const c=el('.pointer');tl.to(c,{x,y,duration:.64,ease:'power2.inOut'},t-.64).to(c,{scale:.78,duration:.085,repeat:1,yoyo:true},t);if(target)tl.to(target,{backgroundColor:mint,duration:.1},t)}
 if(n===3){const drop=cue(16.5,14.271);tl.fromTo(el('.file'),{x:-550,y:-180},{x:0,y:0,duration:1.32,ease:'power2.inOut'},drop-1.32).to(el('.file'),{autoAlpha:0,duration:.15},drop);tl.fromTo(el('.bar'),{scaleY:0},{scaleY:1,duration:.32},drop);tl.fromTo(el('.pointer'),{x:404,y:293},{x:954,y:473,duration:1.32,ease:'power2.inOut'},drop-1.32)}
 if(n===4){
  const drag=cue(23.94,20.822);
  click(a+2.3,659,464);
  tl.fromTo(el('.region'),{scaleX:.03},{scaleX:1,duration:.9,immediateRender:false},drag)
    .to(el('.pointer'),{x:751,duration:.9},drag);
 }
 if(n===5)s.querySelectorAll('.item').forEach((it,i)=>click([cue(26.5,22.837),cue(28.3,24.457),cue(30.32,26.274)][i],962+i*142,285+130*i,it));
 if(n===6){click(cue(33.14,28.524),1010,545,el('.middle'));tl.set(el('.status'),{textContent:'Profil desis tersimpan — track belum dibersihkan'},cue(33.14,28.524)+.25)}
 if(n===7){tl.set(el('.key'),{autoAlpha:0},a).set(el('.key'),{autoAlpha:1},selectAll-.288).to(el('.region'),{x:-496,scaleX:1388/92,duration:.26},selectAll).to(el('.key'),{backgroundColor:mint,duration:.13},selectAll).set(el('.note'),{textContent:'seluruh rekaman terpilih'},selectAll+.3)}
 if(n===8){
  const drag=slider-1.52;
  click(drag-.1,275,454);
  tl.to(el('.knob'),{x:122,duration:1.52},drag).to(el('.pointer'),{x:393,duration:1.52},drag);
  for(let k=1;k<=6;k++)tl.set(el('.number'),{textContent:`${6+k} dB`},drag+k*1.52/6);
  click(preview,328,549,el('.action'));click(ok,1460,549,el('.ok'))
 }
 if(n===11){
  const knob=el('.knob'),cursor=el('.pointer');
  tl.set(knob,{x:122},a).set(cursor,{x:393,y:400},a);
  for(const [at,duration,x,from,step] of [[a+1.575,1.6,820,12,2],[a+4.775,1.4,122,24,-2]]){
   tl.to(knob,{x,duration,ease:'power2.inOut'},at).to(cursor,{x:x+271,duration,ease:'power2.inOut'},at);
   for(let k=1;k<=6;k++)tl.set(el('.number'),{textContent:`${from+k*step} dB`},at+k*duration/6);
  }
  tl.set(el('.warn'),{textContent:'kembali ke nilai contoh'},a+6.275).to(el('.reminder'),{backgroundColor:mint,duration:.2},a+6.275);
 }
 if(el('.needle')){const demo=n===9||n===10;tl.to(el('.needle'),{x:1385,ease:'none',duration:demo?demoDur:Math.max(.01,d-.25)},demo?data.demo[n-9]:a+.2)}
});
const rows=data.lines;
rows.forEach((row,i)=>{
 const line=document.createElement('div');document.querySelector('#captions').append(line);
 const next=rows[i+1]?.[0][0]??seconds;
 const demoAt=data.demo.find(t=>t>row[0][0]&&t<next);const end=demoAt??next;
 if(row[0][0]===0)line.style.visibility='visible';else tl.set(line,{autoAlpha:1},row[0][0]);
 tl.set(line,{autoAlpha:0},end);
 row.forEach(([at,word],j)=>{const span=document.createElement('span');span.textContent=word;line.append(span);tl.set(span,{color:mint,y:-5},at).set(span,{color:'#f9f4e7',y:0},row[j+1]?.[0]??end)})
});
tl.fromTo('#progress',{scaleX:0},{scaleX:1,duration:seconds,ease:'none'},0);
window.__timelines=window.__timelines||{};window.__timelines.studio=tl;
