const tl=gsap.timeline({paused:true}),mint='#63eddc',salmon='#ff936c';
const seconds=window.videoDuration;
const cue=(key,fallback)=>data.cues?.[key]??fallback;
const demoDur=data.demoDur??1.22;
const T=[0,cue(6.26,5.507),cue(9.4,8.242),cue(14.34,12.471),cue(18.24,15.693),cue(25.66,22.144),cue(31.26,26.976),cue(38.36,32.933),cue(42.1,36.181),cue(51.66,44.325),cue(56,49.4),cue(59.84,53.903),seconds];
const selectAll=cue(39.74,34.175),slider=cue(45.96,39.628),preview=cue(47.06,40.474),ok=cue(50.98,43.857);
if(data.demo.length!==2 || !Number.isFinite(demoDur) || demoDur<=0 || data.demo.some((t,i)=>!Number.isFinite(t)||t<T[i+9]||t+demoDur>T[i+10]))throw Error('Periksa demo, demoDur dan cues 56/59.84');
if(!(T[7]<=selectAll && selectAll<T[8] && T[8]<slider && slider<preview && preview<ok && ok<T[9]))throw Error('Periksa urutan Ctrl+A, slider, Preview dan OK');
const titles=['Rekaman|berdesis?','Mikrofon|baru?','Coba|Audacity.','Masukkan rekaman','Cari jeda tanpa ucapan','Pilih efek','Ambil profil desis','Pilih seluruh rekaman','Dengarkan dulu hasilnya','Sebelum','Sesudah','Jaga suara|tetap alami.'];
const wave=(clean=false)=>`<div class="bar">${data.peaks.map((a,i)=>`<i style="height:${Math.min(99,a*160+(clean?3:13)*(1+.33*Math.sin(i*1.9)))}%;background:${a>.02?mint:salmon}"></i>`).join('')}<b class="needle"></b></div>`;
const desk=(title,content)=>`<div class="desk"><div class="head">${title}<small>48 kHz &nbsp; MONO</small></div>${content}</div>`;
const pointer='<svg class="pointer" viewBox="0 0 80 95"><path d="M5 6L16 78L31 59L52 90L68 80L48 49L75 45Z" fill="#fff5da" stroke="#0a111b" stroke-width="6"/></svg>';
function scene(n,title){
 if(title.includes('|'))return `<small>STUDIO &nbsp; / &nbsp; AUDIO</small><h1>${title.replace('|','<br><em>')}</em></h1><div class="disc"><b><span>MIC CHECK</span></b></div>`;
 let ui='';
 if([3,4,7].includes(n))ui=desk('Rekaman.wav',wave()+(n===3?'<div class="file">Rekaman.wav</div>':'<div class="region"></div>')+(n===7?'<div class="key">Ctrl + A</div>':''));
 if(n===5)ui='<div class="menu">'+['Effect','Noise Removal and Repair','Noise Reduction'].map((s,i)=>`<div class="item" style="margin-left:${i*142}px">${s}</div>`).join('')+'</div>';
 if(n===6)ui=desk('Noise Reduction','<div style="height:103px;overflow:hidden;display:grid;align-content:center;margin-top:30px">'+wave()+'</div><div class="action middle">Get Noise Profile</div>');
 if(n===8)ui=desk('Noise Reduction','<div class="slider"><div class="knob"></div></div><div class="number">6 dB</div><div class="action">Preview</div><div class="action ok">OK</div>');
 if(n===9||n===10)ui=desk(n===9?'Simulasi   /   0 dB':'Simulasi   /   −12 dB',wave(n===10));
 return `<h2>${title}</h2>${ui}${[3,4,5,6,8].includes(n)?pointer:''}`;
}
titles.forEach((title,n)=>{
 if(T[n]>=seconds)return;
 const s=document.createElement('section'),a=T[n],d=Math.min(seconds,T[n+1])-a;
 s.id='shot'+n;s.innerHTML=scene(n,title);if(title.includes('|'))s.className='intro';document.querySelector('#stage').append(s);
 const el=k=>s.querySelector(k);
 if(n)tl.set(s,{autoAlpha:1},a);
 tl.set(s,{autoAlpha:0},a+d);
 tl.fromTo(el('h1,h2'),{x:n?-165:0,opacity:n?0:1},{x:0,opacity:1,duration:.46,ease:'power3.out'},a);
 if(n)tl.fromTo('#wipe',{x:-1920},{x:1920,duration:.34,ease:'power1.inOut',immediateRender:false},a-.17);
 if(el('.disc')){
  tl.fromTo(el('.disc'),{x:n?380:0,scale:n?.67:.92},{x:0,scale:1,duration:.65,ease:'back.out(1.15)'},a);
  tl.to(el('.disc'),{rotation:d*78,duration:d,ease:'none'},a);
 }
 if(el('.desk'))tl.fromTo(el('.desk'),{y:70,opacity:0},{y:0,opacity:1,duration:.4},a).to(el('.desk'),{scale:1.04,duration:d-.42,ease:'power1.inOut'},a+.41);
 if(el('.pointer'))tl.set(el('.pointer'),{x:1410,y:571},a);
 function click(t,x,y,target){const c=el('.pointer');tl.to(c,{x,y,duration:.64,ease:'power2.inOut'},t-.64).to(c,{scale:.78,duration:.085,repeat:1,yoyo:true},t);if(target)tl.to(target,{backgroundColor:mint,duration:.1},t)}
 if(n===3){tl.fromTo(el('.file'),{x:-550,y:-180},{x:0,y:0,duration:1.32,ease:'power2.inOut'},12.95).to(el('.file'),{autoAlpha:0,duration:.15},14.27);tl.fromTo(el('.bar'),{scaleY:0},{scaleY:1,duration:.32},14.27);tl.fromTo(el('.pointer'),{x:404,y:293},{x:954,y:473,duration:1.32,ease:'power2.inOut'},12.95)}
 if(n===4){click(18,161,464);tl.fromTo(el('.region'),{scaleX:.03},{scaleX:1,duration:.9},20.82).to(el('.pointer'),{x:299,duration:.9},20.82)}
 if(n===5)s.querySelectorAll('.item').forEach((it,i)=>click([cue(26.5,22.837),cue(28.3,24.457),cue(30.32,26.274)][i],962+i*142,265+137*i,it));
 if(n===6)click(cue(33.14,28.524),1010,545,el('.middle'));
 if(n===7){tl.to(el('.region'),{scaleX:9.57,duration:.26},selectAll).to(el('.key'),{backgroundColor:mint,duration:.13},selectAll)}
 if(n===8){
  const drag=slider-1.52;
  click(drag-.1,281,379);
  tl.to(el('.knob'),{x:122,duration:1.52},drag).to(el('.pointer'),{x:403,duration:1.52},drag);
  for(let k=1;k<=6;k++)tl.set(el('.number'),{textContent:`${6+k} dB`},drag+k*1.52/6);
  click(preview,328,549,el('.action'));click(ok,1460,549,el('.ok'))
 }
 if(el('.needle')){const demo=n===9||n===10;tl.to(el('.needle'),{x:1385,ease:'none',duration:demo?demoDur:Math.max(.01,d-.25)},demo?data.demo[n-9]:a+.2)}
});
const rows=[...data.lines,...data.demo.map(t=>[[t,'Mic check.']])].sort((a,b)=>a[0][0]-b[0][0]);
rows.forEach((row,i)=>{
 const line=document.createElement('div');document.querySelector('#captions').append(line);
 const next=rows[i+1]?.[0][0]??seconds;
 const end=data.demo.includes(row[0][0])?Math.min(next,row[0][0]+demoDur):next;
 if(row[0][0]===0)line.style.visibility='visible';else tl.set(line,{autoAlpha:1},row[0][0]);
 tl.set(line,{autoAlpha:0},end);
 row.forEach(([at,word],j)=>{const span=document.createElement('span');span.textContent=word;line.append(span);tl.set(span,{color:mint,y:-5},at).set(span,{color:'#f9f4e7',y:0},row[j+1]?.[0]??end)})
});
tl.fromTo('#progress',{scaleX:0},{scaleX:1,duration:seconds,ease:'none'},0);
window.__timelines=window.__timelines||{};window.__timelines.studio=tl;
