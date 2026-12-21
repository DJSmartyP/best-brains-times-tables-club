import {reportData} from './parents.mjs?v=8';
import {centreCanRead} from './demo.mjs?v=9';
import {today} from './maths.mjs';
import {renderAnalytics} from './analytics.mjs?v=8';
const btn=(text,action,cls='')=>`<button type="button" data-do="${action}" class="db-btn ${cls}">${text}</button>`;
const date=at=>new Date(at).toLocaleDateString('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short'});
const pct=(n,d)=>d?Math.round(n*100/d)+'%':'—';
const metric=(label,value,sub)=>`<div><span>${label}</span><strong>${value}</strong><small>${sub}</small></div>`;
export function insights(s,period=7){
 const d=reportData(s),cut=new Date(today()+'T12:00Z');
 cut.setUTCDate(cut.getUTCDate()-period+1);
 const rounds=(s.demoSessions||[]).filter(x=>!period||today(x.at)>=today(cut));
 const total=k=>rounds.reduce((n,x)=>n+x[k],0);
 const timed=rounds.filter(x=>Number.isFinite(x.avgResponseMs)&&x.correct);
 const count=timed.reduce((n,x)=>n+x.correct,0);
 const mean=count?timed.reduce((n,x)=>n+x.correct*x.avgResponseMs,0)/count:null;
 const focus=[...d.rows].sort((a,b)=>b.retry.length-a.retry.length||a.secure.length-b.secure.length||a.tested-b.tested)[0];
 return {d,focus,rounds,mean,total:total('total'),right:total('correct'),seconds:Math.round(total('durationMs')/1000)};
}
function register(f,site){
 return `<section class="db-panel" data-guide="centre-link"><h2>${f.linked?'Registered at '+site:'Centre registration'}</h2>
 <p>${f.linked?site+' can see past and future results and set practice. Unlinking ends access and clears outstanding practice. You keep the full report.':'Registering at a centre automatically gives its tutors access to previous and future results, timings and mock scores. They can also set practice.'}</p>
 ${f.linked?btn('Unlink centre','family:unlink','pale'):btn('Choose a centre','stage:link')}</section>`;
}
function mocks(s){
 const list=s.mocks,change=list.length>1?list[0].score-list[1].score:null;
 return `<section class="db-panel" data-guide="mock"><h2>Year 4 mock check</h2><p>3 warm-ups, then 25 questions with 6 seconds each. Allow about 5 minutes.</p>
 ${list.length?'<p><b>Latest '+list[0].score+'/25</b> · '+date(list[0].at)+(change===null?'':change===0?' · Same as last time':' · '+Math.abs(change)+(change>0?' more':' fewer')+' correct than last time')+'</p>':''}
 ${btn('Start mock check','go:mock','gold')}</section>`;
}
function assignment(s,centre){
 const last=s.lastTask;
 return `<section class="db-panel" data-guide="assignment"><h2>Tutor practice</h2>
 <p role="status">${s.assigned?'<b>'+s.assigned+' times table</b> · 10 questions waiting on the child’s home screen.':'No outstanding practice.'}</p>
 ${last?'<p>Last completed · '+last.table+'× on '+date(last.at)+' · <b>'+last.score+'/10</b></p>':''}
 ${centre?'<p>Pick a table to '+(s.assigned?'replace the current task.':'set 10 questions.')+'</p><div class="db-pick">'+Array.from({length:11},(_,i)=>btn((i+2)+'×','assign:'+(i+2),s.assigned===i+2?'gold':'pale')).join('')+'</div>'+(s.assigned?btn('Cancel assignment','assign:0','pale'):''):''}</section>`;
}
export function dashboard(s,f,role,period,name,site){
 const centre=role==='centre',linked=centreCanRead(f);
 const head=`<div class="db"><div class="db-head" data-guide="learner"><div><small>BEST BRAINS · YEAR 4</small><h1>${centre?site:'Family dashboard'}</h1>
 <p data-guide="centre-overview">${centre?(linked?name+' · Individual progress':'No pupils yet'):f.registered?name+' · '+(linked?'Registered at '+site:'Home practice'):'Times tables practice at home'}</p></div>
 ${(centre?linked:f.registered)?'<div>'+btn('Download progress PDF','pdf','gold')+'<div class="download-status" role="status"></div></div>':''}</div>`;
 if(centre&&!linked)return head+`<section class="db-panel" data-guide="no-shares"><h2>No pupils registered yet</h2><p>Choose this centre when registering a child in Adult logon. Their results will appear here automatically, including earlier practice.</p>${btn('Switch role','switch-role')}</section></div>`;
 const {d,focus,rounds,mean,total,right,seconds}=insights(s,period);
 const examples=(focus.retry.length?focus.retry:focus.untested).slice(0,3);
 const n=focus.a, action=centre?'assign:':'coach:';
 const why=focus.retry.length?'These facts were missed on the most recent attempt.':focus.untested.length?'Try these facts to see how well they’re known.':'Practise recalling these products without counting.';
 const practice=examples.length?examples:focus.facts.slice(0,3);
 const score=s.mocks[0];
 const tiles=d.rows.map(r=>{
 const tries=r.facts.reduce((a,x)=>a+(x.e?.seen||0),0),good=r.facts.reduce((a,x)=>a+(x.e?.correct||0),0);
 return `<details><summary><b>${r.a}×</b><span>${pct(good,tries)}</span><span>${r.secure.length}/11</span><span class="${r.retry.length?'db-warn':''}">${r.retry.length||'—'}</span></summary>
 <div><p>${r.retry.length?'Try again · '+r.retry.map(x=>x.a+' × '+x.b+' = '+x.a*x.b).join(', '):tries?'No current mistakes.':'No attempts recorded.'} ${r.untested.length} untried.</p>
 ${btn((centre?'Assign ':'Practise ')+r.a+'×',action+r.a)}</div></details>`;
 }).join('');
 return head+`<div class="db-filter"><h2>Practice summary</h2><div>${[[7,'7 days'],[28,'28 days'],[0,'All rounds']].map(([k,v])=>btn(v,'period:'+k,k===period?'':'pale')).join('')}</div></div>
 <div class="db-stats">
 ${metric('Time played',seconds>=60?Math.floor(seconds/60)+'m '+seconds%60+'s':seconds+'s',rounds.length+' completed rounds')}
 ${metric('Accuracy',pct(right,total),total?right+' of '+total+' correct':'No questions yet')}
 ${metric('Answer speed',mean===null?'—':(mean/1000).toFixed(1)+'s','Correct timed answers')}
 ${metric('Latest mock',score?score.score+'/25':'—',score?date(score.at)+' · All time':'No mock taken')}
 </div>
 <div class="db-pair"><section class="db-panel db-next" data-guide="next">
 <small>${centre?'TEACHING PRIORITY':'WHAT TO PRACTISE NEXT'}</small><h2>${n} times table</h2><p>${why}</p>
 <div class="db-facts">${practice.map(x=>'<b>'+n+' × '+x.b+' = '+n*x.b+'</b>').join('')}</div>
 ${btn(centre?'Assign 10 questions':'Start 10 questions',action+n,'gold')}
 <p>${centre?'This replaces any pending task.':'Opens child view for this round.'}</p></section>
 ${centre?assignment(s,true):mocks(s)}</div>
 <section class="db-panel" data-guide="tables"><h2>Times tables breakdown</h2><p>All-time results. Open a row for the exact facts to practise. Secure means correct in two consecutive sessions.</p>
 <div class="db-grid"><strong>Table</strong><strong>Accuracy</strong><strong>Secure</strong><strong>Retry</strong></div>${tiles}</section>
 ${centre?'':'<div class="db-pair">'+register(f,site)+(linked?assignment(s,false):'<section class="db-panel"><h2>Home practice</h2><p>Try 10 mixed questions together without a timer. Check missed facts in the maths notebook afterwards.</p>'+btn('Start daily warm-up','coach:daily')+'</section>')+'</div>'}
 <div class="db-charts">${renderAnalytics({...s,demoSessions:rounds},{role,includeSample:false})}</div>
 <p class="db-caption">This demo uses up to 100 recent rounds from this browser for the summary and charts. Table results and mock history are kept separately.</p></div>`;
}
