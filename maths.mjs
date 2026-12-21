import {all,shuffle,tables,key,form} from './engine.mjs?v=2';
import {reportData} from './parents.mjs?v=8';
export const today=(time=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(time);
export function streak(s){
 const days=new Set((s.demoSessions||[]).map(x=>today(x.at)));
 const date=new Date(today()+'T12:00Z');
 if(!days.has(today()))date.setUTCDate(date.getUTCDate()-1);
 let n=0;
 while(days.has(today(date))){n++;date.setUTCDate(date.getUTCDate()-1)}
 return n;
}
export function review(s){
 const missed=reportData(s).rows.flatMap(r=>r.retry.map(f=>[f.a,f.b]));
 return s.reviewQueue??missed;
}
export const titles={retry:'Tricky facts',daily:'Daily warm-up',minute:'One-minute maths',product:'Find the product',check:'Times tables check'};
export function makeRound(s,id){
 const number=Number(id),pool=id==='retry'?review(s):tables.includes(number)?all.filter(q=>q[0]===number):all;
 if(!pool.length)return null;
 const q=id==='check'?form():shuffle(pool).slice(0,10);
 return {id,q,title:titles[id]||number+' times table',log:[],i:0,mode:'practice',value:'',ready:false,feedback:false};
}
export function choices(q){
 const [a,b]=q,n=a*b;
 return shuffle([n,...shuffle([...new Set([n+a,n-a,n+b,n-b,n+1,n-1])]).slice(0,3)]);
}
export function tableMap(s,interactive=true){
 return '<div class="mc-map">'+reportData(s).rows.map(r=>{
 const total=r.facts.reduce((n,f)=>n+(f.e?.seen||0),0),right=r.facts.reduce((n,f)=>n+(f.e?.correct||0),0);
 const status=r.secure.length===11?'Mastered':r.retry.length?'Try again':total?'Building':'New';
 const tag=interactive?'button':'div';
 return `<${tag} class="mc-cell" data-status="${status}" ${interactive?'data-do="math:'+r.a+'"':''}><b>${r.a}×</b><small>${total?Math.round(100*right/total)+'%':'—'}</small><small>${status}</small></${tag}>`;
 }).join('')+'</div>';
}
export function recordRound(s,g){
 const hits=g.log.filter(x=>x.ok).length;
 const earned=g.id!=='check'&&g.log.length>=5&&g.log.some(x=>x.value!=='')&&['minute','daily','product'].includes(g.id);
 if(earned){s.bolts++;s.rewardRounds++}
 if(g.id==='daily')s.dailyDate=today();
 if(g.id==='minute')s.bestMinute=Math.max(s.bestMinute||0,hits);
 if(g.id==='check')s.checks=[{at:Date.now(),score:hits},...s.checks||[]].slice(0,20);
 return {kind:'math',id:g.id,title:g.title,hits,log:g.log,earned};
}
