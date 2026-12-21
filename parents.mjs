export const matrixTables=Array.from({length:11},(_,i)=>i+2);
export function recordEvidence(s,results,kind){
 s.tableEvidence??={};s.reportCounts??={practice:0,mock:0};
 s.reportCounts[kind]=(s.reportCounts[kind]||0)+1;
 const session={};for(const r of results)session[r.q.join('x')]??=r;
 for(const [k,r] of Object.entries(session)){
  let e=s.tableEvidence[k]??={seen:0,correct:0,streak:0,mock:0,practice:0};
  e.seen++;e[kind]++;e.last=!!r.ok;e.correct+=Number(r.ok);e.streak=r.ok?e.streak+1:0;
 }
}
export function reportData(s){
 const rows=matrixTables.map(a=>{
  const facts=matrixTables.map(b=>({a,b,e:s.tableEvidence?.[a+'x'+b]}));
  const untested=facts.filter(f=>!f.e),retry=facts.filter(f=>f.e?.last===false),secure=facts.filter(f=>f.e?.streak>=2);
  const label=untested.length===11?'Not yet tested':secure.length===11?'Mastered in this app':retry.length?'Needs practice':'Building evidence';
  return {a,facts,untested,retry,secure,label,tested:11-untested.length};
 });
 return {rows,tested:rows.reduce((n,r)=>n+r.tested,0),secure:rows.reduce((n,r)=>n+r.secure.length,0),mastered:rows.filter(r=>r.secure.length===11).length,attempts:(s.reportCounts?.practice??0)+(s.reportCounts?.mock??0),latest:s.mocks?.[0]?.score,speed:s.latestSpeed,hasOlder:!s.reportCounts&&(s.rounds>0||s.mocks?.length>0)||s.rounds>(s.reportCounts?.practice??0)+(s.speedRounds??0)||(s.mocks?.length??0)>(s.reportCounts?.mock??0)};
}
export const evidenceStyles={
 secure:{symbol:'S',label:'Secure',fill:'.78 .92 .85',ink:'.04 .33 .24'},
 revisit:{symbol:'R',label:'Revisit',fill:'1 .85 .67',ink:'.40 .20 .03'},
 building:{symbol:'B',label:'Building',fill:'.81 .91 1',ink:'.08 .29 .49'},
 unseen:{symbol:'-',label:'Not yet tested',fill:'.92 .94 .97',ink:'.34 .41 .50'}
};
export function factStatus(f){return !f.e?'unseen':f.e.last===false?'revisit':f.e.streak>=2?'secure':'building'}
const latin=s=>String(s).replaceAll('×','x').replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/[^\x20-\x7e]/g,'');
const esc=s=>latin(s).replace(/[()\\]/g,'\\$&');
export function childProgress(s,d=reportData(s)){
 const rounds=Math.max(0,Math.floor(Number(s.rewardRounds??s.rounds)||0)),step=rounds%5;
 const weak=[...d.rows].sort((a,b)=>b.retry.length-a.retry.length).find(r=>r.retry.length);
 const starting=[...d.rows].sort((a,b)=>b.tested-a.tested).find(r=>r.untested.length);
 const targets=weak?.retry.slice(0,3)??starting?.untested.slice(0,3)??[];
 return {rounds,step,level:Math.floor(rounds/5)+1,toNext:5-step,known:d.rows.filter(r=>r.secure.length===11).map(r=>r.a),secure:d.secure, tried:d.tested, right:d.rows.flatMap(r=>r.facts).filter(f=>f.e?.correct>0).length,speed:d.speed,targets,kind:weak?'revisit':targets.length?'new':'mixed'};
}
export function childAchievement(kid){
 const k=kid.known;
 const names=k.length>1?k.slice(0,-1).join(', ')+' and '+k.at(-1):String(k[0]);
 if(k.length){
  const detail=k.length<=3?'in my '+names+' times '+(k.length===1?'table':'tables'):'across '+k.length+' times tables';
  return ['I got every question '+detail+' right first time.','I got each answer right on two separate tries.'];
 }
 const count=n=>n+(n===1?' question':' different questions');
 if(kid.secure)return ['I got '+count(kid.secure)+' right first time on two separate tries.','I can keep practising to learn more.'];
 if(kid.right)return ['I got '+count(kid.right)+' right while practising.','I can try them again to see what I remember.'];
 if(kid.tried)return ['I had a go at '+count(kid.tried)+'.','I can start by trying one of them again.'];
 return ['I am ready to try my first times tables questions.','I can start with a table I know a little already.'];
}
function makePdf(pages,jpeg,avatar){
 const enc=new TextEncoder(),arr=[enc.encode('%PDF-1.4\n')],offset=[0];let size=arr[0].length;
 const add=(i,str,bin=null,tail='')=>{offset[i]=size;let body=enc.encode(i+' 0 obj\n'+str);arr.push(body);size+=body.length;if(bin){arr.push(bin);size+=bin.length}let end=enc.encode(tail+'\nendobj\n');arr.push(end);size+=end.length};
 add(1,'<< /Type /Catalog /Pages 2 0 R >>');
 add(2,'<< /Type /Pages /Kids ['+pages.map((_,i)=>[7+i*2,'0 R'].join(' ')).join(' ')+'] /Count '+pages.length+' >>');
 add(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 add(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 function imageObject(i,pic){if(pic)add(i,'<< /Type /XObject /Subtype /Image /Width '+pic.w+' /Height '+pic.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pic.bytes.length+' >>\nstream\n',pic.bytes,'\nendstream');else add(i,'null')}
 imageObject(5,jpeg);imageObject(6,avatar);
 pages.forEach((p,n)=>{let i=7+n*2;add(i,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject <<'+(jpeg?' /Logo 5 0 R':'')+(avatar?' /Avatar 6 0 R':'')+' >> >> /Contents '+(i+1)+' 0 R >>');const b=enc.encode(p.join('\n'));add(i+1,'<< /Length '+b.length+' >>\nstream\n',b,'\nendstream')});
 const x=size;arr.push(enc.encode('xref\n0 '+offset.length+'\n0000000000 65535 f \n'+offset.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF\n'));return new Blob(arr,{type:'application/pdf'})
}
export function createParentPdf(data,date,jpeg,child=null){
 const ink='.08 .19 .32', muted='.23 .34 .47', blue='.06 .30 .56', green='.04 .35 .22', red='.54 .16 .14';
 const y=n=>842-n;
 const tx=(x,top,s,z=11,b=false,c=ink)=>'BT /F'+(b?'2':'1')+' '+z+' Tf '+c+' rg 1 0 0 1 '+x+' '+y(top)+' Tm ('+esc(s)+') Tj ET';
 const rect=(x,t,w,h,c)=>c+' rg '+x+' '+y(t+h)+' '+w+' '+h+' re f';
 const common=(n)=>[rect(0,0,595,99,'.93 .97 1'),jpeg?'q 139 0 0 53 432 767 cm /Logo Do Q':tx(437,49,'BEST BRAINS',14,true,blue),tx(35,33,'BEST BRAINS  /  TIMES TABLES',10,true,blue),tx(35,63,n===1?'Times tables progress':'Fact-by-fact next steps',22,true),tx(35,84,date+'  |  Years 3 and 4 practice',10,false,muted),rect(35,796,525,1,'.82 .87 .92'),tx(35,814,'Practice evidence from this browser only. Not a school assessment.',9,false,muted),tx(514,814,n+' of '+(child?3:2),9,false,muted)];
 const p=common(1);
 const cards=[
  [data.mastered+'/11','Tables mastered','.88 .96 .92',green],
  [data.tested+'/121','Facts tested','.88 .94 1',blue],
  [data.secure+'/121','Facts secure','.89 .95 1',blue],
  [data.latest==null?'Not taken':data.latest+'/25','Latest practice mock','1 .94 .81','.38 .25 .06']
 ];
 cards.forEach(([v,l,bg,fg],i)=>{const x=35+i*133;p.push(rect(x,115,126,69,bg),tx(x+10,150,v,v==='Not taken'?17:23,true,fg),tx(x+10,170,l,9,true,fg))});
 p.push(tx(35,220,'Times tables map',17,true),tx(35,239,'Each square is one multiplication fact. Read across from the first number.',10,false,muted));
 Object.values(evidenceStyles).forEach(({symbol,label,fill,ink},i)=>{const x=35+i*131;p.push(rect(x,255,19,17,fill),tx(x+6,267,symbol,9,true,ink),tx(x+25,267,label,9,true,ink))});
 p.push(rect(35,288,525,27,blue),tx(44,305,'TABLE',8,true,'1 1 1'),tx(484,305,'SECURE',8,true,'1 1 1'));
 matrixTables.forEach((n,i)=>p.push(tx(99+i*34-(n>9?3:0),305,'x'+n,9,true,'1 1 1')));
 data.rows.forEach((r,i)=>{const t=315+i*25;p.push(rect(35,t,525,25,i%2?'.96 .98 1':'1 1 1'),tx(48,t+16,r.a+'x',10,true),tx(487,t+16,r.secure.length+'/11',10,true,r.secure.length===11?green:muted));r.facts.forEach((f,j)=>{const q=evidenceStyles[factStatus(f)],x=90+j*34;p.push(rect(x,t+2,30,21,q.fill),tx(x+12,t+16,q.symbol,9,true,q.ink))})});
 const best=[...data.rows].sort((a,b)=>b.retry.length-a.retry.length)[0],first=data.rows.find(x=>x.untested.length);
 p.push(rect(35,613,525,84,'.95 .97 1'),rect(35,613,4,84,blue),tx(51,637,'Start here next',14,true,blue),
  tx(51,657,best.retry.length?'Revisit these facts first: '+best.retry.slice(0,4).map(f=>f.a+' x '+f.b).join(', ')+'.':first?'Try the '+first.a+'x table to collect more evidence.':'Keep practising a mixed set over several days.',11,true),
  tx(51,678,best.retry.length?'Try a few untimed questions, then revisit them in another session.':'Page 2 lists exactly which facts are still untested.',10,false,muted));
 p.push(tx(35,723,'Secure = correct first time in the last two separate sessions. This measures accuracy, not speed.',9,false,muted),
 tx(35,740,'Mastered = all 11 facts secure. Revisit = wrong or blank first try. Building = more evidence needed.',9,false,muted),
 tx(35,757,data.attempts+' completed evidence sessions.'+(data.hasOlder?' Some earlier rounds could not be included.':''),9,false,muted),
 tx(35,777,data.speed?'Latest speed round: '+data.speed.correct+'/'+data.speed.total+' correct with '+data.speed.seconds+' seconds per question.':'Speed practice: no timed practice round completed yet.',9,true,blue));
 const detail=common(2);detail.push(tx(35,123,'Revisit = first answer in the latest session was wrong or blank. Untested = no evidence recorded.',10.5,false));
 const fmt=(r,list)=>list.length===11?'All 11 facts':list.length?list.map(f=>f.b).join(', '):'None';
 data.rows.forEach((r,i)=>{let top=147+i*54;detail.push(rect(35,top,525,48,i%2?'.93 .97 1':'.96 .98 .99'),tx(46,top+17,r.a+'x',12,true,blue),tx(96,top+17,'Revisit: '+fmt(r,r.retry),10,true,r.retry.length?red:muted),tx(96,top+34,'Untested: '+fmt(r,r.untested),10,false,muted))});
 detail.push(tx(35,765,'Numbers on a row are the second factor: a 7 on the 6x row means 6 x 7.',9,false,muted));
 if(!child)return makePdf([p,detail],jpeg);
 const kid=child.progress, achievement=childAchievement(kid), testTitle=child.sample?'FICTIONAL DEMO  |  NO REAL PUPIL DATA':'MY PERSONAL PRACTICE REPORT';
 const gold='1 .80 .37', pale='.90 .96 1', cream='1 .96 .84', white='1 1 1';
 const third=[
  rect(0,0,595,842,'.97 .99 1'),rect(0,0,595,168,'.06 .22 .41'),rect(0,162,595,6,gold),
  tx(34,37,'BEST BRAINS  /  TIMES TABLES',11,true,gold),tx(34,80,'My times tables progress',29,true,white),tx(34,112,'Look how far you have come!',15,false,white),tx(34,143,testTitle,9,true,'.77 .89 1'),
  rect(35,193,525,260,pale),child.scene?'q 525 0 0 260 35 '+y(453)+' cm /Avatar Do Q':'',rect(49,214,267,215,pale),rect(35,193,525,4,'.30 .57 .82'),
  tx(53,230,'MY GAME LEVEL',11,true,blue),tx(51,281,'Level '+kid.level,44,true,ink),
  tx(53,310,kid.rounds===1?'1 game round completed':kid.rounds+' game rounds completed',15,true),
  tx(53,334,'Every practice round counts.',10,false,muted),
  ...Array.from({length:5},(_,i)=>rect(53+i*44,352,37,11,i<kid.step?'.09 .49 .73':'.73 .84 .94')),
  tx(53,389,kid.toNext+(kid.toNext===1?' more round':' more rounds')+' to Level '+(kid.level+1),11,true,blue),
  tx(53,412,'Try the timer when you are ready.',10,false,muted),
  child.scene?'':child.avatar?'q 204 0 0 173 333 '+y(408)+' cm /Avatar Do Q':'',
  rect(330,396,215,43,'.06 .22 .41'),tx(342,413,child.avatarName||'My brain',15,true,white),
  tx(342,430,child.world||'Maths Studio',9,false,white),
  rect(35,470,525,91,'.90 .97 .93'),tx(52,500,'What I can do',17,true),
  tx(52,522,achievement[0],11,true,green),
  tx(52,539,achievement[1],10,false,muted),
  ...(kid.speed?[tx(52,554,'With the timer: I got '+kid.speed.correct+' out of '+kid.speed.total+' right with '+kid.speed.seconds+' seconds for each question.',9,true,blue)]:[]),
  rect(35,578,525,166,cream),tx(52,611,'My next challenge',18,true),
  tx(52,639,kid.targets.length? (kid.kind==='revisit'?'Give these another go: ':'Try some new facts: ')+kid.targets.map(f=>f.a+' x '+f.b).join('   |   '):'Keep your facts fresh with a mixed practice round.',12,true),
  tx(52,667,kid.targets.length?'Pick one fact. Draw it as equal groups or use counters.':'Pick a fact you know and show it in two different ways.',11),
  tx(52,688,kid.targets.length?'Tell someone how you worked it out. Then try a short round.':'Try a short round. See if you can remember the answers a little faster.',11),
  tx(52,719,'Try it on paper, with a grown-up, or in Times Tables Club.',10,false,muted),
  rect(35,796,525,1,'.82 .87 .92'),tx(35,814,'Be your best, one fact at a time.',10,true,blue),tx(514,814,'3 of 3',9,false,muted)
 ];
 return makePdf([p,detail,third],jpeg,child.scene||child.avatar);
}
export async function reportJpeg(url,background='#edf7ff',width=400){
 return new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>{try{const c=document.createElement('canvas');c.width=width;c.height=Math.round(width*(img.naturalHeight/img.naturalWidth||.85));const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.95).split(',')[1]),x=>x.charCodeAt(0));resolve({w:c.width,h:c.height,bytes})}catch{resolve(null)}};
  img.onerror=()=>resolve(null);img.src=url;
 });
}

export const logoJpeg=url=>reportJpeg(url);

export async function reportWorldScene(sprite,tile,avatar){
 const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
 try{
  const [stage,brain]=await Promise.all([load(sprite),load(avatar)]),c=document.createElement('canvas');
  c.width=1050;c.height=520;
  const ctx=c.getContext('2d'),sw=stage.naturalWidth/2,sh=stage.naturalHeight/2,crop=sw*520/1050;
  ctx.drawImage(stage,sw*(tile%2),sh*Math.floor(tile/2)+(sh-crop)/2,sw,crop,0,0,1050,520);
  ctx.drawImage(brain,580,22,410,349);
  return {w:1050,h:520,bytes:Uint8Array.from(atob(c.toDataURL('image/jpeg',.94).split(',')[1]),x=>x.charCodeAt(0))};
 }catch{return null}
}
