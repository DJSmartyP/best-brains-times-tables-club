export const quotas={2:[0,2],3:[1,3],4:[1,3],5:[1,3],6:[2,4],7:[2,4],8:[2,4],9:[2,4],10:[0,2],11:[1,3],12:[2,4]};
export const tables=Object.keys(quotas).map(Number), all=tables.flatMap(a=>tables.map(b=>[a,b]));
export const key=([a,b])=>[Math.min(a,b),Math.max(a,b)].join('×');
export function shuffle(a,r=Math.random){let v=[...a];for(let i=v.length-1;i;i--){let j=Math.floor(r()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}
export function valid(q){
 if(q.length!==25||new Set(q.map(key)).size!==25||q.some(x=>x.some(n=>!tables.includes(n))))return false;
 let ks1=q.filter(([a])=>[2,5,10].includes(a)).length;
 return ks1>=3&&ks1<=7&&tables.every(t=>{let [lo,hi]=quotas[t], n=q.filter(x=>x[0]===t).length,m=q.filter(x=>x[1]===t).length;return n>=lo&&n<=hi&&m>=Math.max(0,lo-1)&&m<=hi+1});
}
export function form(r=Math.random){
 for(let k=0;k<5000;k++){
  const cs=Object.fromEntries(tables.map(t=>[t,quotas[t][0]]));
  for(let i=Object.values(cs).reduce((a,b)=>a+b,0);i<25;i++){let opts=tables.filter(t=>cs[t]<quotas[t][1]);cs[opts[Math.floor(r()*opts.length)]]++}
  let ks=cs[2]+cs[5]+cs[10];if(ks<3||ks>7)continue;
  const used=new Set(),second={},q=[];
  for(let a of shuffle(tables,r))for(let i=0;i<cs[a];i++){
   let opts=shuffle(tables,r).filter(b=>!used.has(key([a,b]))&&(second[b]||0)<quotas[b][1]+1);
   opts.sort((x,y)=>Math.max(0,quotas[y][0]-1-(second[y]||0))-Math.max(0,quotas[x][0]-1-(second[x]||0)));
   if(!opts.length)break;let b=opts[0];q.push([a,b]);used.add(key([a,b]));second[b]=(second[b]||0)+1;
  }
  if(valid(q))return shuffle(q,r);
 }
 return [[2,8],[2,9],[3,5],[3,11],[4,6],[4,10],[5,7],[5,11],[6,6],[6,7],[6,9],[7,3],[7,8],[7,11],[8,4],[8,8],[8,12],[9,3],[9,4],[9,12],[10,8],[11,6],[12,5],[12,7],[12,12]];
}
export const correct=(q,value)=>value!==''&&Number(value)===q[0]*q[1];
export function run(questions,{duration=6000,gap=3000,start=0}={}){
 let i=0,value='',stage='question',deadline=start+duration,questionAt=start,history=[];
 return {get stage(){return stage},get deadline(){return deadline},get index(){return i},get value(){return value},get history(){return history},
  input(k,now){if(stage!=='question'||now>=deadline)return false;if(k==='Backspace'||k==='Delete'){value=value.slice(0,-1);return true}if(/^\d$/.test(k)&&value.length<3){value+=k;return true}return false},
  lock(now){if(stage!=='question')return false;const q=questions[i];history.push({q,value,ok:correct(q,value),responseMs:Math.max(0,Math.min(now,deadline)-questionAt)});stage=i===questions.length-1?'finished':'gap';deadline=Math.min(now,deadline)+gap;return true},
  tick(now){if(stage==='question'&&now>=deadline){this.lock(deadline);return 'locked'}if(stage==='gap'&&now>=deadline){i++;value='';stage='question';questionAt=now;deadline=now+duration;return 'next'}return ''}};
}
export const blank=()=>({bolts:0,rounds:0,rewardRounds:0,profile:{brain:'pip',wear:'plain',look:'plain',shoes:'plain'},facts:{},mocks:[],lastMiss:[],practice:[],seen:0});
export function migrateProgress(s){s.rewardRounds??=Math.max(0,Number(s.rounds)||0);return s}
export function practiceDone(s,results,{seconds=0}={}){migrateProgress(s);if(speedRound(seconds,results)){s.bolts++;s.rewardRounds++}s.rounds++;s.seen+=results.length;s.practice.unshift({ok:results.filter(r=>r.ok).length,n:results.length});s.practice=s.practice.slice(0,20);for(let r of results){let k=key(r.q),f=s.facts[k]??={n:0,ok:0,struggle:0};f.n++;f.ok+=Number(r.ok);f.struggle=Math.max(0,f.struggle+(r.ok?-1:2));}return s}
export const eligible=(s,item)=>s.bolts>=item.at;


export function practiceSeconds(pace,quiet=false,selection=''){
 const seconds=Number(pace);
 return !quiet&&selection!=='focus'&&[6,10].includes(seconds)?seconds:0;
}
export function speedRound(seconds,results){
 if(![6,10].includes(seconds)||results.length!==5||!results.some(r=>r.value||r.ok))return null;
 return {seconds,correct:results.filter(r=>r.ok).length,total:5};
}
