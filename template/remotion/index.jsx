import React from 'react';
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame, spring, delayRender, continueRender, cancelRender} from 'remotion';
import data from './timing.json';
import {fps,frames} from './settings.json';
const F='Poppins,Arial,sans-serif';
if(typeof document!=='undefined'){const h=delayRender('font');Promise.all([['SemiBold',600],['Bold',700],['ExtraBold',800]].map(async([f,w])=>{const face=new FontFace('Poppins',`url(${staticFile(`fonts/Poppins-${f}.ttf`)})`,{weight:w});document.fonts.add(await face.load())})).then(()=>continueRender(h)).catch(cancelRender)}
const ink='#101a2b',paper='#fff6e1',blue='#3948df',pop='#ff673e',yellow='#ffd057';
const cue=(key,fallback)=>data.cues?.[key]??fallback;
const start=[0,cue(6.26,5.507),cue(9.4,8.242),cue(14.34,12.471),cue(18.24,15.693),cue(25.66,22.144),cue(31.26,26.976),cue(38.36,32.933),cue(42.1,36.181),cue(51.66,44.325),cue(59.84,53.903)];
const demoDur=data.demoDur??1.22, switchAt=cue(56,data.demo[0]+demoDur);
const selectAll=cue(39.74,34.175), slider=cue(45.96,39.628), preview=cue(47.06,40.474), ok=cue(50.98,43.857);
if(data.demo.length && (data.demo.length!==2 || !data.demo.every(Number.isFinite) || !Number.isFinite(demoDur) || demoDur<=0 ||
    !Number.isFinite(switchAt) || data.demo[0]<start[9] || data.demo[0]+demoDur>switchAt || switchAt>data.demo[1] || data.demo[1]+demoDur>start[10]))throw Error('Periksa demo, demoDur dan cues 56/59.84 di assets/timing.json');
if(!(start[7]<=selectAll && selectAll<start[8] && start[8]<slider && slider<preview && preview<ok && ok<start[9]))throw Error('Periksa urutan Ctrl+A, slider, Preview dan OK');
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
const Title=({x=0,y=0,size=48,color=ink,children,mid=false})=><text x={x} y={y} fontSize={size} fontWeight="900" fill={color} textAnchor={mid?'middle':'start'}>{children}</text>;
function Wave({t,w=1250,h=290,p=0,clean=false}){return <g>{data.peaks.map((v,i)=>{const z=Math.min(1,v*1.6+(clean?.035:.14)*(.85+.35*Math.cos(i*1.83+t*6)))*h;return <rect key={i} x={w*(i/182-.5)} y={-z/2} width={w/227} height={z} rx={3} fill={i/182<p?pop:v>.02?blue:'#bc8b61'}/>})}<path d={`M${w*(p-.5)} ${-h*.58}v${h*1.16}`} stroke={ink} strokeWidth="4"/></g>}
function Pointer({x,y,age}){return <g transform={`translate(${x} ${y})`}><circle r={46*clamp(age*2)} fill="none" stroke={pop} strokeWidth={6} opacity={1-clamp(age*2)}/><path d="M0 0L13 74L28 53L50 88L65 78L44 46L70 43Z" stroke={ink} strokeWidth="6" fill={yellow}/></g>}
function Mic({t,small=0}){return <g transform={`translate(${1400+394*small} ${485+80*small+12*Math.sin(t*2)}) scale(${1-.84*small}) rotate(${10+4*Math.sin(t)})`}>
  <circle r="333" fill={blue}/>{Array.from({length:36},(_,i)=><path d={`M0 -347v-${18+19*Math.sin(t*4+i)**2}`} transform={`rotate(${10*i})`} key={i} stroke={ink} strokeWidth="5"/>)}
  <path d="M-169 -54V0a169 169 0 0 0 338 0v-54M0 169V258M-106 258H106" stroke={yellow} strokeWidth="34" strokeLinecap="round" fill="none"/>
  <rect x="-116" y="-248" width="232" height="366" rx="116" fill={paper} stroke={ink} strokeWidth="12"/>
  {[-165,-127,-89,-51].map(y=><path key={y} d={`M-72 ${y}H72`} stroke={ink} strokeWidth="18" strokeLinecap="round"/>)}<circle cy="39" r="29" fill={pop}/>
</g>}
function Panel({n,t,u}){
 const progress=ease((t-21)/.7),all=ease((t-selectAll)/.34),after=t>=switchAt;
 if(n===5){const times=[cue(26.5,22.837),cue(28.3,24.457),cue(30.32,26.274)];let x=-805,y=201,at=0;return <g>{['Effect','Noise Removal and Repair','Noise Reduction'].map((s,i)=>{let a=times[i],q=ease((t-a+.65)/.65);x+=(i*133-15-x)*q;y+=((i-1)*147-y)*q;if(t>=a)at=a;return <g key={s} transform={`translate(${(i-1)*174} ${(i-1)*147})`}><rect x="-512" y="-61" width="1024" height="122" rx="17" fill={t>=a?blue:paper} stroke={ink} strokeWidth="5"/><Title mid y={18} size={50} color={t>=a?paper:ink}>{s}</Title></g>})}<Pointer x={x} y={y+23} age={t-at}/></g>}
 if(n===9){if(!data.demo.length)return null;const d=data.demo[after?1:0];return <g><Title x={-750} y={-116} size={78} color={blue}>{after?'Sesudah':'Sebelum'}</Title><Title x={366} y={-116} size={45}>{after?'−12 dB':'Tanpa reduksi'}</Title><g transform="translate(0 68)"><Wave t={t} h={234} w={1500} p={clamp((t-d)/demoDur)} clean={after}/></g></g>}
 const s=ease(1+(t-slider)/1.63),q=ease(1+(t-preview)/Math.min(.67,preview-slider)),z=ease(1+(t-ok)/Math.min(1.057,ok-preview));
 return <g><rect x="-734" y="-203" width="1500" height="445" rx="32" fill={ink}/><rect x="-750" y="-220" width="1500" height="445" rx="32" fill="#fffdf4" stroke={ink} strokeWidth="7"/><Title x={-677} y={-134} size={39}>{[6,8].includes(n)?'Noise Reduction':'Rekaman.wav'}</Title>
 {[3,4,7].includes(n)&&<g transform="translate(0 42)">
 <rect x="-650" y="-142" width={n===7?1300*all:n===4?137*progress:0} height="284" fill={yellow}/>
 {t>=14.27&&<Wave t={t} w={1300} h={223}/>}
 {n===3&&t<14.45&&<g transform={`translate(${-420+420*ease(u/1.8)} ${-134+134*ease(u/1.8)})`}><rect x="-220" y="-60" width="440" height="120" rx="21" fill={blue}/><Title mid y={15} color={paper}>Rekaman.wav</Title><Pointer x={129} y={21} age={t-14.27}/></g>}
 {n===4&&<><rect x="-650" y="-142" width="137" height="284" stroke={pop} strokeWidth="6" fill="none"/><Title x={-475} y={-100} size={32}>Desis</Title><Pointer x={400-1050*ease(u/2)+137*progress} y={32} age={t-21.27}/></>}
 {n===7&&t>=selectAll&&<Title x={374} y={-177} color={blue}>Ctrl + A</Title>}</g>}
 {n===6&&<><Wave t={t} h={128} p={ease((t-28.524)/2.5)}/><rect x="-367" y="86" width="734" height="100" rx="13" fill={blue}/><Title mid y={152} color={paper}>{t<28.524?'Get Noise Profile':'Profil tersimpan'}</Title><Pointer x={510-358*ease(u/1.54)} y={-140+294*ease(u/1.54)} age={t-28.524}/></>}
 {n===8&&<><path d="M-610 -32H280" stroke={ink} strokeWidth="14"/><circle cx={-499+111*s} cy="-32" r="33" fill={pop}/><Title x={401} y={-15} size={69}>{Math.round(6+6*s)} dB</Title>{['Preview','OK'].map((l,i)=><g key={l} transform={`translate(${i?446:-446} 138)`}><rect x="-175" y="-57" width="350" height="114" rx="17" fill={t>=[preview,ok][i]?pop:blue}/><Title mid y={16} color={paper}>{l}</Title></g>)}<Pointer x={-499+111*s+892*z} y={-32+190*q} age={t-(t>=ok?ok:preview)}/></>}
 </g>
}
function Film(){const frame=useCurrentFrame(),t=frame/fps,n=start.findLastIndex(s=>t>=s),u=t-start[n];
 const a=spring({fps,frame:u*fps,config:{damping:16,stiffness:140}}),intro=n<3||n===10;
 const title=[['Rekaman','berdesis?'],['Beli mikrofon','baru?'],['Coba','Audacity.'],['Jaga suara','tetap alami.']][n===10?3:n];
 const line=data.lines.findLast(r=>r[0][0]<=t);
 const row=data.demo.some(d=>t>=d&&t<d+demoDur)?[[0,'Mic check.']] : !line||data.demo.some(d=>line[0][0]<d&&t>=d+demoDur)?[]:line;
 return <AbsoluteFill style={{background:paper,fontFamily:F}}><svg width="1920" height="1080">
 <rect width={1920*frame/frames} height="14" fill={pop}/><Title x={89} y={107} size={46}>Studio Suara</Title><Title x={1400} y={107} size={36}>AUDACITY  /  {String(n+1).padStart(2,'0')}</Title><path d="M90 147H1830" stroke={ink} strokeWidth="4"/>
 {n>=3&&n<=8&&<Title mid x={960} y={107} size={32}>Simulasi antarmuka</Title>}
 {n<=8&&<Mic t={t} small={ease((t-start[3]+.21)/.42)}/>}
 {intro?<>{n===10&&<Mic t={t}/>} <g transform={`translate(${90-500*(1-a)} 0)`}><Title y={423} size={128}>{title[0]}</Title><Title y={578} size={142} color={blue}>{title[1]}</Title><g transform="translate(456 744)"><Wave t={t} w={891} h={114} p={u/6}/></g></g></>:<><Title mid x={960} y={282} size={84}>{['Impor rekaman','Cari jeda tanpa ucapan','Pilih efek','Ambil profil desis','Pilih seluruh rekaman','Dengarkan dulu hasilnya','Tes dengar • Simulasi'][n-3]}</Title><g transform={`translate(${n===9?960:884} ${582+160*(1-a)}) scale(${.92+.06*a+.018*Math.sin(u)})`}><Panel {...{n,t,u}}/></g></>}
 {start.slice(1).map(c=>Math.abs(t-c)<.21&&<rect key={c} x={4000*(t-c+.21)/.42-2000} width="2000" height="893" fill={blue}/>)}
 </svg><div style={{position:'absolute',bottom:0,height:187,width:'100%',background:ink,color:paper,display:'flex',justifyContent:'center',alignItems:'center',gap:18,fontSize:56,fontWeight:700}}>{row.map(([at,w],i)=><span key={i} style={{color:t>=at&&(!row[i+1]||t<row[i+1][0])?yellow:paper}}>{w}</span>)}</div></AbsoluteFill>
}
registerRoot(()=> <Composition id="Studio" component={Film} width={1920} height={1080} fps={fps} durationInFrames={frames}/>);
