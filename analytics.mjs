const dayMs=86400000;
const dayKey=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
const shortDate=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'});
const longDate=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short',year:'numeric'});
const number=new Intl.NumberFormat('en-GB',{maximumFractionDigits:1});
const plural=(n,unit)=>n+' '+unit+(n===1?'':'s');
const duration=ms=>{
 const sec=Math.round(ms/1000), min=Math.floor(sec/60), h=Math.floor(min/60);
 return h ? h+' hr '+min%60+' min' : min ? min+' min '+sec%60+' sec' : sec+' sec';
};
const percent=(correct,total)=>total?Math.round(correct*100/total):null;
const ratio=s=>s.correct+'/'+s.total;
const bounded=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const series=[
 {key:'practice', label:'Timed games',css:'games'},
 {key:'untimed',label:'No-timer practice',css:'untimed'},
 {key:'mock',label:'MTC mock',css:'mock-series'}
];
const category=s=>s.mode==='mock'?'mock':s.timed?'practice':'untimed';
const label=s=>s.activity?esc(s.activity):series.find(x=>x.key===category(s)).label;
const rows=s=>(Array.isArray(s?.demoSessions)?s.demoSessions:[]).filter(x=>x&&
 bounded(x.at,1,8.64e15)&&bounded(x.durationMs,0,dayMs)&&Number.isInteger(x.correct)&&Number.isInteger(x.total)&&bounded(x.total,1,250)&&bounded(x.correct,0,x.total)&&
 (x.mode==='practice'||x.mode==='mock')&&typeof x.timed==='boolean')
 .map(x=>({...x,sample:false,avgResponseMs:(x.timed||x.mode==='mock')&&x.correct>0&&bounded(x.avgResponseMs,0,60000)?x.avgResponseMs:null}));
function examples(earliest){
 const start=Math.min(Date.now(),earliest??Infinity);
 return [
  [12,24000,2,5,'practice',true,4200],[12,49500,3,5,'practice',false,null],
  [9,22400,3,5,'practice',true,3900],[8,125000,14,25,'mock',true,3800],
  [5,19400,4,5,'practice',true,3180],[5,71000,5,5,'practice',false,null],
  [3,107000,17,25,'mock',true,3300],[2,17800,5,5,'practice',true,2850]
 ].map(([days,durationMs,correct,total,mode,timed,avgResponseMs])=>({at:start-days*dayMs,durationMs,correct,total,mode,timed,avgResponseMs,sample:true}));
}
function daily(all){
 const groups=new Map();
 for(const s of all){
  const key=dayKey.format(s.at);
  if(!groups.has(key))groups.set(key,{at:s.at,practice:[],untimed:[],mock:[],all:[]});
  const d=groups.get(key); d.all.push(s); d[category(s)].push(s);
 }
 return [...groups.values()];
}
const sum=(xs,key)=>xs.reduce((n,s)=>n+s[key],0);
const meanSpeed=xs=>{
 const timed=xs.filter(s=>s.avgResponseMs!==null);
 return timed.length?timed.reduce((n,s)=>n+s.avgResponseMs*s.correct,0)/sum(timed,'correct')/1000:null;
};
const pointDays=(days,series,metric)=>series.map(s=>({...s,points:days.flatMap((d,i)=>{
 const v=metric(d[s.key]); return v===null?[]:[{v,i}];
})})).filter(s=>s.points.length);
const axis=(xs,max,format)=>{
 const y=i=>134-i*(114/4), x0=51, x1=416;
 return Array.from({length:5},(_,i)=>'<line x1="'+x0+'" x2="'+x1+'" y1="'+y(i)+'" y2="'+y(i)+'"/><text x="47" y="'+(y(i)+4)+'" text-anchor="end">'+format(max*i/4)+'</text>').join('')+
 (xs.length===1?'<text x="233" y="156" text-anchor="middle">'+esc(shortDate.format(xs[0].at))+'</text>':xs.length?'<text x="51" y="156">'+esc(shortDate.format(xs[0].at))+'</text><text x="416" y="156" text-anchor="end">'+esc(shortDate.format(xs.at(-1).at))+'</text>':'');
};
const xAt=(i,n)=>n===1?233:51+i*(365/(n-1));
const yAt=(v,max)=>134-(v/max)*114;
const coords=(p,n,max)=>xAt(p.i,n).toFixed(2)+','+yAt(p.v,max).toFixed(2);
const svg=content=>'<svg viewBox="0 0 440 166" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'+content+'</svg>';
const legend=xs=>'<ul class="an-legend">'+xs.map(x=>'<li><span class="an-key '+x.css+'" aria-hidden="true"></span>'+x.label+'</li>').join('')+'</ul>';
function chart(days,lines,max,format){
 if(!days.length||!lines.length)return '<p class="an-empty">Not enough results to draw this chart yet.</p>';
 const n=days.length;
 return svg('<g class="an-axis">'+axis(days,max,format)+'</g>'+lines.map(s=>
 '<g class="an-line '+s.css+'">'+(s.points.length>1?'<polyline points="'+s.points.map(p=>coords(p,n,max)).join(' ')+'"/>':'')+
 s.points.map(p=>'<circle cx="'+xAt(p.i,n).toFixed(2)+'" cy="'+yAt(p.v,max).toFixed(2)+'" r="3.5"/>').join('')+'</g>').join(''))+legend(lines);
}
function activity(days){
 const data=days.map(x=>sum(x.all,'durationMs')/60000), max=Math.max(1,Math.ceil(Math.max(...data)));
 const width=Math.min(22,Math.max(2,365/Math.max(1,days.length)*.57));
 return days.length?svg('<g class="an-axis">'+axis(days,max,v=>number.format(v)+'m')+'</g>'+data.map((v,i)=>'<rect class="an-bar" x="'+(xAt(i,days.length)-width/2).toFixed(2)+'" width="'+width+'" rx="2" y="'+yAt(v,max).toFixed(2)+'" height="'+(134-yAt(v,max)).toFixed(2)+'"/>').join('')):'<p class="an-empty">Time will appear after a round is completed.</p>';
}
function tile(title,copy,data,key){
 return '<article class="an-tile" data-analytics="'+key+'"><h3>'+title+'</h3><p>'+copy+'</p>'+data+'</article>';
}
const kpi=(value,name)=>'<div class="an-kpi"><strong>'+value+'</strong><span>'+name+'</span></div>';
export function renderAnalytics(s,{role='parent',includeSample=true}={}){
 if(role!=='parent'&&role!=='centre')return '';
 const real=rows(s).sort((a,b)=>a.at-b.at);
 const all=(includeSample?[...examples(real[0]?.at),...real]:real);
 const days=daily(all), view=days.slice(-14), latest=all.at(-1), latestMock=all.findLast(x=>x.mode==='mock');
 const speed=pointDays(view,series.filter(x=>x.key!=='untimed'),meanSpeed);
 const speedMax=Math.max(4,Math.ceil(Math.max(0,...speed.flatMap(s=>s.points.map(p=>p.v)))/4)*4);
 const accur=pointDays(view,series,xs=>percent(sum(xs,'correct'),sum(xs,'total')));
 const heading=role==='centre'?'Shared learner analytics':'Progress and practice';
 return '<section class="an-dash" aria-labelledby="analytics-title"><div class="an-intro" data-analytics="summary"><span class="an-badge">Demo analytics</span><h2 id="analytics-title">'+heading+'</h2><p>'+(includeSample?'Charts include clearly labelled example activity for the sample learner. Rounds you finish in this demo appear as “This demo”.':'Only rounds completed in this demo are included.')+'</p></div>'+
 '<div class="an-kpis">'+kpi(all.length,'Completed rounds')+kpi(duration(sum(all,'durationMs')),'Time played')+kpi(latest?ratio(latest):'—','Latest round')+kpi(latestMock?ratio(latestMock):'—','Latest MTC mock')+'</div>'+
 '<div class="an-tiles">'+
 tile('Time played','Minutes in completed rounds by day. The last 14 days with activity are shown.',activity(view),'activity')+
 tile('Accuracy over time','Percentage correct by day. Compare results within the same activity.',chart(view,accur,100,v=>v+'%'),'accuracy')+
 tile('Speed over time','Average time for a correct answer in timed rounds. Lower means quicker. No-timer rounds are not counted.',chart(view,speed,speedMax,v=>number.format(v)+'s'),'speed')+'</div>'+
 '<details class="an-history" data-analytics="history"><summary>View round history and chart data</summary>'+
 (all.length?'<div class="an-table-scroll" tabindex="0" role="region" aria-label="Round history"><table><caption>Completed rounds, newest first</caption><thead><tr><th scope="col">Date</th><th scope="col">Activity</th><th scope="col">Time played</th><th scope="col">Correct</th><th scope="col">Average correct answer</th><th scope="col">Source</th></tr></thead><tbody>'+
 [...all].reverse().map(s=>'<tr><td>'+esc(longDate.format(s.at))+'</td><td>'+label(s)+'</td><td>'+duration(s.durationMs)+'</td><td>'+ratio(s)+'</td><td>'+(s.avgResponseMs===null?'—':number.format(s.avgResponseMs/1000)+' s')+'</td><td>'+(s.sample?'Example':'This demo')+'</td></tr>').join('')+
 '</tbody></table></div>':'<p>No completed rounds yet.</p>')+'</details></section>';
}
