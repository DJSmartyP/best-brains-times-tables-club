import {directoryKey,legacyKey,centres,clean,progressKey,readDirectory,newCode,pupilsFor,accountForm,roster} from './accounts.mjs?v=10';
import {today,streak,review,titles,makeRound,choices,tableMap,recordRound} from './maths.mjs';
import {dashboard} from './dashboards.mjs?v=9';
import {roles,homePage,initialFamily,centreCanRead,guideFor} from './demo.mjs?v=9';
import {all,tables,shuffle,key,form,run,correct,blank,practiceDone,migrateProgress,practiceSeconds,speedRound} from './engine.mjs?v=2';
import {items,inventory,art as legacyArt,brainNameParts,savedBrainAlias} from './avatar.mjs';
import {toyArt as art,toyPalette,toyColour,validToyColour,toyImageUrl} from './toy-avatar.mjs?v=13';
import {platform,worldMeter,groupsHint,stageFinish} from './motion.mjs';
import {worlds,getWorld,worldTexture} from './worlds.mjs?v=8';
import {rewards,owned,offer,buy,migrateRewards,costLabel,rewardEntry,rewardTrack} from './rewards.mjs?v=12';
import {recordEvidence,reportData,createParentPdf,logoJpeg,reportJpeg,childProgress,reportWorldScene,matrixTables,evidenceStyles,factStatus} from './parents.mjs?v=8';
const root=document.querySelector('#root'),say=document.querySelector('#announce'); let storage=legacyKey;
let s=blank();try{let x=JSON.parse(localStorage.getItem(storage));if(x?.profile&&x?.facts)s=x}catch{}
migrateRewards(s);migrateProgress(s);
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(s))}catch{}};
save();
const logoUrl='art/best-brains-logo.svg';
let page='home',tab='wear',note='',preview=null,pace=0,noPad=false,game=null,clock=null,result=null,worldNote='',worldPreview=null;
const currentWorld=()=>getWorld(s.world);
const focusPrefs=()=>!!s.focusMode;
const worldArt=(w,cls='')=>'<div class="world-art '+cls+'" data-world="'+w.id+'" aria-hidden="true"></div>';
const names={home:'Home',practice:'Games',mock:'MTC Mock',lab:'My Buddy',progress:'Progress',assets:'Contact sheet',worlds:'Worlds',parents:'Parents'};
const namesSlot={wear:'Accessories',shoes:'Shoes',look:'Finishes'};
const starter={brain:'pip',colour:'plain',wear:'plain',look:'plain',shoes:'plain'};

const button=(label,action,extra='')=>'<button type="button" class="button '+extra+'" data-do="'+action+'">'+label+'</button>';
const go=(label,p,extra='')=>button(label,'go:'+p,extra);
const intro=(tag,title,sub)=>'<div class="intro"><span class="eyebrow">'+tag+'</span><h1>'+title+'</h1><p>'+sub+'</p></div>';
const fmt=q=>q.join(' × ');
const factTag=q=>'<span class="fact">'+fmt(q)+'</span>';
const getItem=(slot,id)=>inventory.find(x=>x.slot===slot&&x.id===id);
const brainName=()=>savedBrainAlias(s.brainAlias)||'Best Brains Buddy';

const trouble=()=>Object.entries(s.facts).filter(([,f])=>f.struggle>0).sort((a,b)=>b[1].struggle-a[1].struggle).map(([k])=>k.split('×').map(Number));
const nextUnlock=()=>offer(s);
const section=(title,sub)=>'<div class="section-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div></div>';
function header(){
 const nav=k=>'<button type="button" data-do="go:'+k+'" '+(page===k?'aria-current="page"':'')+'>'+names[k]+'</button>';
 return '<header><div class="bar"><a href="#home" class="brand" data-do="go:home"><img class="brand-logo" src="'+logoUrl+'" alt="Best Brains"><span class="brand-product">Times Tables<br>Club</span></a><nav aria-label="Main navigation">'+['home','practice','lab'].map(nav).join('')+'</nav><span class="bolts"><span class="bolt" aria-hidden="true">ϟ</span> '+s.bolts+' '+(s.bolts===1?'Bolt':'Bolts')+'</span></div></header>';
}
function offerBar(track='gear'){
 const n=offer(s,track);
 if(!n)return '<div class="callout"><strong>Collection complete!</strong><p>Every reward is yours to customise and equip.</p></div>';
 const available=s.bolts>=n.price;
 const list=rewards.filter(r=>rewardTrack(r.slot)===track);
 const step='<span class="unlock-step">Unlock '+(list.indexOf(n)+1)+' of '+list.length+'</span>';
 return '<div class="callout offer"><div><span class="eyebrow">Next '+(track==='colour'?'colour':'gear or world')+'</span><strong>'+n.name+'</strong>'+step+'<p>'+costLabel(n.price)+' · '+(available?'Ready to buy':costLabel(n.price-s.bolts)+' to go')+'</p></div><div class="actions">'+(available?button('Unlock for '+costLabel(n.price),'buy:'+n.slot+':'+n.id):button('Play to earn Bolts','quick-play','alt'))+'</div></div>';
}
function rewardHint(slot,i){
 const n=rewardEntry(slot,i.id),next=offer(s,rewardTrack(slot));
 return n?.key===next?.key?'Next · '+costLabel(n.price):n?'Later in the collection · '+costLabel(n.price):'Ready';
}
function home(){
 const missed=review(s),latest=s.checks?.[0],days=streak(s),rounds=s.rounds||0;
 const level=Math.min(4,Math.floor(rounds/5)),rank=['Starter','Number finder','Pattern spotter','Times tables star','Maths champion'][level];
 const cards=[
 ['retry','Practise the facts you missed.',missed.length?missed.length+' to try again':'No missed facts yet'],
 ['daily','10 mixed questions.',s.dailyDate===today()?'Done today ✓':'Start warm-up'],
 ['minute','How many can you get right in 60 seconds?',s.bestMinute!=null?'Best score: '+s.bestMinute:'Start the clock'],
 ['product','Pick the right answer from four numbers.','Play now']
 ];
 return `<div class="mc">
 <div class="mc-top"><section class="mc-hero"><span class="mc-label">Year 4 · MTC practice</span>
 <h1>Ready for your<br>times tables check?</h1><p>25 questions · 6 seconds each</p>
 <button class="mc-yellow" data-do="math:check">Start practice check →</button></section>
 <section class="mc-rank"><div><span class="mc-label">${days?days+' day'+(days===1?'':'s')+' in a row':'Start a streak'}</span>
 <h2>${rank}</h2><div class="mc-stars" aria-label="Rank ${level+1} of 5">${Array.from({length:5},(_,i)=>'<i class="'+(i<=level?'lit':'')+'">★</i>').join('')}</div>
 <p>${level===4?'You’ve reached the top rank!':5-rounds%5+' more '+(rounds%5===4?'round':'rounds')+' to move up'}</p></div>
 <button class="mc-buddy" data-do="go:lab" aria-label="Dress my Buddy">${art(s.profile)}</button>
 <div class="mc-latest">${latest?'Last check: '+latest.score+'/25':'My results'}<button data-do="go:progress">Maths notebook →</button></div></section></div>
 ${s.assigned&&centreCanRead(family)?'<button class="mc-task" data-do="math:'+s.assigned+'">From your tutor · Practise the '+s.assigned+' times table →</button>':''}
 <div class="mc-heading"><h2>Choose a maths game</h2><button data-do="go:practice">More practice →</button></div>
 <div class="mc-cards">${cards.map(([id,desc,cta])=>`<button class="mc-card ${id}" data-do="math:${id}" ${id==='retry'&&!missed.length?'disabled':''}><strong>${titles[id]}</strong><span>${desc}</span><small>${cta}</small></button>`).join('')}</div>
 <section class="mc-board"><div class="mc-heading"><h2>My times tables</h2><span>Pick a table for 10 questions</span></div>${tableMap(s)}</section>
 <div class="mc-links">${go('Choose a practice background','worlds','text')}${go('Dress my Buddy','lab','text')}</div></div>`;
}
function mathsView(g){
 const q=g.q[g.i],time=g.id==='minute'||g.id==='check',left=Math.max(0,Math.ceil((g.deadline-performance.now())/1000));
 if(!g.ready)return '<section class="mc-play"><h1>'+g.title+'</h1><p>'+(
 g.id==='minute'?'Answer as many questions as you can in 60 seconds. Press Enter after each answer.':
 g.id==='check'?'You have 6 seconds for each of 25 questions. Press Enter or let the clock submit your answer. This is practice. Your mock score won’t change.':
 g.id==='product'?'Multiply the two numbers. Tap the matching answer. Try all 10 at your own pace.':
 'Try '+g.q.length+(g.q.length===1?' question':' questions')+' without a timer. Press Enter to check each answer.')+'</p>'+button('Start','begin')+go('Back to maths','home','text')+'</section>';
 const last=g.log.at(-1),done=g.i===g.q.length-1;
 const prompt=g.feedback?`<p role="status">${last.ok?'Correct!':'Remember,'} ${fmt(q)} = ${q[0]*q[1]}</p>${last.ok?'':groupsHint(...q)}${button(done?'See my score':'Next question','advance')}`:
 g.id==='product'?'<div class="mc-choices">'+g.options.map(n=>button(n,'choose:'+n)).join('')+'</div>':
 '<div class="answer" id="answer" aria-live="polite">'+g.value+'</div>'+keypad();
 return `<section class="mc-play"><div class="gamebar"><b>${g.title}</b><span>${g.id==='minute'?g.log.filter(r=>r.ok).length+' right':(g.i+1)+' / '+g.q.length}</span></div>
 ${time?'<p><b id="mc-timer">'+left+'</b> seconds left</p>':''}<h1>${fmt(q)} = ?</h1>${prompt}
 ${g.id==='minute'&&last?'<p role="status">'+(last.ok?'Correct! ':'Last answer: ')+fmt(last.q)+' = '+last.q[0]*last.q[1]+'</p>':''}
 ${button('End round','exit','text')}</section>`;
}
function beginQuestion(g,now){
 g.questionAt=now;g.value='';g.feedback=false;
 if(g.id==='check')g.deadline=now+6000;
 if(g.id==='product')g.options=choices(g.q[g.i]);
 render({focus:true});
}
function finishMaths(g){
 stop();game=null;
 if(g.log.length){
 practiceDone(s,g.log);recordEvidence(s,g.log,'practice');
 recordDemoSession(g,g.log,'practice',['minute','check'].includes(g.id));
 if(+g.id===s.assigned&&centreCanRead(family)){
  s.lastTask={table:s.assigned,score:g.log.filter(x=>x.ok).length,at:Date.now()};delete s.assigned;
 }
 result=recordRound(s,g);save();
 }else result={kind:'math',id:g.id,title:g.title,hits:0,log:[]};
 render({focus:true});
}
function advanceMaths(g,now){
 if(++g.i>=g.q.length){
 if(g.id!=='minute')return finishMaths(g);
 g.q.push(...shuffle(all));
 }
 beginQuestion(g,now);
}
function submitMaths(g,now){
 if(g.feedback||!g.ready)return;
 if(g.id==='minute'&&now>=g.deadline)return finishMaths(g);
 if(!g.value&&now<g.deadline)return;
 const q=g.q[g.i],ok=correct(q,g.value);
 g.log.push({q,ok,value:g.value,responseMs:Math.round(Math.min(now,g.deadline)-g.questionAt)});
 if(Number.isFinite(g.deadline))return advanceMaths(g,now);
 g.feedback=true;render();root.querySelector('[data-do=advance]')?.focus({preventScroll:true});
}
function mathsResult(r){
 const missed=r.log.filter(x=>!x.ok);
 return `<section class="mc-play"><strong>${r.title}</strong><h1>${r.log.length?r.hits+' out of '+r.log.length:'Time’s up!'}</h1>
 ${r.earned?'<p>+1 Bolt for your Buddy</p>':''}
 ${missed.length?'<h2>Facts to practise</h2><div class="mc-review">'+missed.map(x=>'<span>'+fmt(x.q)+' = <b>'+x.q[0]*x.q[1]+'</b></span>').join('')+'</div>':r.log.length?'<p>Every answer was correct!</p>':'<p>Try again when you’re ready.</p>'}
 ${r.id==='retry'&&!review(s).length?'':button('Play again','math:'+r.id)}${go('Back to maths','home','alt')}${go('My notebook','progress','text')}</section>`;
}
function notebook(){
 const checks=s.checks||[];
 return '<section class="demo-shell"><h1>My maths notebook</h1><h2>My practice checks</h2>'+
 (checks.length?'<div class="mc-review">'+checks.slice(0,8).map(x=>'<span>'+new Date(x.at).toLocaleDateString('en-GB')+' · <b>'+x.score+'/25</b></span>').join('')+'</div>':'<p>Finish a practice check to see your scores here.</p>')+
 '<h2>Accuracy by times table</h2>'+tableMap(s)+'<p>Each percentage shows how often you answered correctly. A dash means you haven’t tried that table yet.</p>'+go('My Buddy','lab')+go('Home','home','alt')+'</section>'+progress();
}
function worldPicker(){
 return intro('Explore · Collect · Equip','Choose your world','Earn Bolts in timed rounds, daily warm-ups and Find the product. Worlds unlock along the gear trail. Colour unlocks are separate.')+offerBar()+
 '<div class="world-grid">'+worlds.map(w=>{
 const unlocked=owned(s,{...w,slot:'world'}),on=w.id===currentWorld().id;
 return '<article class="world-card" data-world="'+w.id+'">'+worldArt(w)+'<div class="world-details"><span class="badge">'+(on?'Equipped':unlocked?'Owned':rewardHint('world',w))+'</span><h2>'+w.name+'</h2><p>'+w.description+'</p>'+button(on?'Equipped':unlocked?'Equip world':'Preview stage','world:'+w.id,on?'dark-outline':'sun')+'</div></article>'
 }).join('')+'</div>'+(worldNote?'<div class="notice" role="status">'+worldNote+'</div>':'')+
 (worldPreview?'<div class="full-stage-preview" role="dialog" aria-modal="true" aria-label="Stage preview">'+worldArt(worldPreview)+'<div class="stage-preview-copy"><span class="eyebrow">Stage preview</span><h2>'+worldPreview.name+'</h2><p>'+worldPreview.description+' '+rewardHint('world',worldPreview)+'.</p>'+button('Back to Worlds','closepreview','sun')+'</div></div>':'')+
 '<div class="callout"><p>Practice world: <strong>'+currentWorld().name+'</strong></p>'+go('Start a practice round','practice')+'</div>';
}
const feature=(tag,title,sub,label,p)=>'<article class="panel feature"><span class="badge">'+tag+'</span><h3>'+title+'</h3><p>'+sub+'</p>'+go(label,p,'alt')+'</article>';
const renameForm=()=>{
 const select=(i,label)=>'<label>'+label+'<select name="part'+i+'">'+brainNameParts[i].map(v=>'<option'+(v===s.brainAlias?.[i]?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 return '<form id="brain-name-form" class="brain-name-form"><h3>Pick a Buddy name</h3><p>Mix two words to name your Buddy. No real name needed.</p><div class="brain-name-fields">'+select(0,'First word')+select(1,'Second word')+'</div><div class="actions"><button class="button sun" type="submit">Save Buddy name</button>'+button('Shuffle','alias-shuffle','alt')+(savedBrainAlias(s.brainAlias)?button('Use default name','alias-reset','alt'):'')+'</div></form>';
};
function colourChooser(){
 const equipped=toyColour(s.profile), showing=preview?.slot==='colour'?preview.id:equipped.id;
 const unlocked=c=>c.id==='plain'||owned(s,rewardEntry('colour',c.id));
 const swatch=c=>{
  const reward=rewardEntry('colour',c.id),has=unlocked(c),on=showing===c.id;
  const label=has?(equipped.id===c.id?'Equipped':'Owned'):(reward===offer(s,'colour')?'Next · ':'Locked · ')+costLabel(reward.price);
  return '<button class="buddy-colour'+(on?' is-selected':'')+'" type="button" style="--paint:'+c.hex+'" data-do="paint:'+c.id+'" aria-pressed="'+on+'"><span class="buddy-swatch" aria-hidden="true"></span><strong>'+c.name+'</strong><small>'+label+'</small></button>';
 };
 return '<section class="palette-box" aria-label="Buddy colours"><div class="palette-heading"><div><h3>Paint your Buddy</h3><p>Try any colour. Unlock new ones with Bolts.</p></div><span class="buddy-count">'+toyPalette.filter(unlocked).length+'/'+toyPalette.length+' owned</span></div><div class="buddy-colours">'+toyPalette.map(swatch).join('')+'</div><p>'+(preview?.slot==='colour'?'Preview: <strong>'+preview.name+'</strong> · '+rewardHint('colour',preview):'Equipped: <strong>'+equipped.name+'</strong>')+'</p></section>';
}
function lab(){
 const w=currentWorld(),show=preview?{...s.profile,[preview.slot]:preview.id}:s.profile,n=nextUnlock();
 const desc=preview?'Trying on '+preview.name:(n?'Next: '+n.name+' · '+costLabel(n.price):'Every item unlocked!');
 return intro('Collect & customise','My Buddy','Name your Best Brains Buddy, unlock colours and try on gear.')+
 '<div class="lab"><aside class="stage lab-stage" aria-label="Avatar preview">'+worldArt(w)+'<div class="stage-inner">'+art(show)+platform(w)+'<h2>'+brainName()+'</h2><p>'+desc+'</p></div></aside><div><details class="name-disclosure buddy-name"'+(note==='Buddy name saved.'?' open':'')+'><summary>Name your Buddy <span>'+brainName()+'</span></summary>'+renameForm()+'</details>'+colourChooser()+offerBar('colour')+
 offerBar('gear')+'<div class="chips" aria-label="Wardrobe categories">'+Object.keys(namesSlot).map(k=>'<button class="chip" data-do="tab:'+k+'" aria-pressed="'+(tab===k)+'">'+namesSlot[k]+'</button>').join('')+'</div><div class="items">'+inventory.filter(i=>i.slot===tab).map(i=>{const locked=!owned(s,i),on=s.profile[i.slot]===i.id;return '<button class="item '+(locked?'locked':'')+'" data-do="equip:'+i.slot+':'+i.id+'" aria-pressed="'+on+'">'+art({...starter,brain:s.profile.brain,colour:s.profile.colour,[i.slot]:i.id})+'<span>'+i.name+'</span><small>'+(on?'Equipped':locked?rewardHint(i.slot,i):'Try it on')+'</small></button>'}).join('')+'</div>'+
 (note?'<div class="notice" role="status">'+note+'</div>':'')+'</div></div>';
}
function practice(){return '<section class="practice-intro">'+worldArt(currentWorld())+'<div><span class="eyebrow">Practice in '+currentWorld().name+'</span><h1>Play &amp; practise</h1><p>Five questions. Play with a timer to earn a Bolt and work towards your next level, or practise without a timer.</p>'+go('Change world','worlds','dark-outline')+'</div></section>'+'<div class="panel pace-panel"><fieldset><legend>How fast shall we go?</legend><div class="pace-options">'+[[0,'No timer','Take your time'],[10,'10 seconds','Try getting quicker'],[6,'6 seconds','Try Year 4 check speed']].map(([n,title,sub])=>'<label><input type="radio" name="pace" value="'+n+'" '+((focusPrefs()?0:pace)===n?'checked':'')+(focusPrefs()&&n?' disabled':'')+'><span><strong>'+title+'</strong><small>'+sub+'</small></span></label>').join('')+'</div><p>Start with a table you know. When you are getting most answers right, give the next speed a go.</p></fieldset><label class="practice-controls"><input class="switch" id="focusMode" type="checkbox" '+(focusPrefs()?'checked':'')+'> <strong>Quiet practice:</strong> turn off the timer and hide the game art</label><label class="practice-controls"><input class="switch" id="reduceMotion" type="checkbox" '+(s.reduceMotion?'checked':'')+'> <strong>Less animation</strong></label></div>'+'<div class="grid">'+pick('Pick a table','Build confidence one table at a time.','Choose below')+pick('Mixed practice','A bit of everything from the 2 to 12 times tables.',button('Start mixed round','practise:mixed'))+pick('My tricky facts','Revisit mistakes from practice and your latest mock.',button('Start tricky round','practise:tricky'))+'</div>'+section('Choose a table','')+'<div class="tables">'+tables.map(t=>button(t+'×','practise:'+t,'alt')).join('')+'</div>'}
const pick=(title,sub,action)=>'<article class="panel feature"><h3>'+title+'</h3><p>'+sub+'</p>'+action+'</article>';
function mockLanding(){return intro('Year 4 · England','MTC Mock','A practice mock, not the official check.')+'<section class="panel playbox"><h3>Get used to the real pace</h3><div class="check-info"><p><b>3 warm-ups</b>, then <b>25 scored questions</b>. Warm-ups don’t count.</p><p><b>6 seconds</b> to answer each question. Enter submits early, otherwise your answer is taken when time runs out. There’s a <b>3-second gap</b> between questions.</p><p>Your score and missed facts appear at the end. There is no pass mark.</p><label><input class="switch" id="noPad" type="checkbox" '+(noPad?'checked':'')+'> Hide the on-screen keypad (keyboard only)</label></div>'+button('Start now','warm','mtc-start')+'</section>'}
function mock(){return '<div class="mtc-shell">' +go('Back to family dashboard','family','text')+mockLanding()+'</div>'}
const mockStep=(title,copy,label,op)=>'<section class="mtc-shell"><p class="mtc-brand">Best Brains practice mock</p><h1>'+title+'</h1><p>'+copy+'</p>'+button(label,op,'mtc-start')+'</section>';
function mockQuestion(g){
 const i=g.m.index,practice=g.mode==='warm',q=g.q[i];
 if(g.m.stage==='gap')return '<section class="mtc-shell mtc-gap"><div class="mtc-meta">'+(practice?'<span>PRACTICE</span>':'')+'</div><h1>'+(practice?'Practice question ':'Question ')+(i+2)+'…</h1></section>';
 return '<section class="mtc-shell mtc-round"><div class="mtc-meta">'+(practice?'<span>PRACTICE</span>':'')+'<strong>Time left: <b id="mtc-time">6</b></strong></div><h1 class="mtc-equation"><span>'+fmt(q)+' =</span><span id="answer" role="status" aria-label="Your answer">'+g.m.value+'</span></h1>'+(noPad?'<p class="mtc-key-help">Use the number keys, Backspace and Enter.</p>':'<div class="mtc-keypad" aria-label="Number pad">'+['1','2','3','4','5','6','7','8','9','Delete','0','Enter'].map(k=>'<button type="button" data-key="'+k+'" '+(k==='Delete'?'aria-label="Delete last digit"':'')+'>'+(k==='Delete'?'⌫':k)+'</button>').join('')+'</div>')+'</section>';
}
function progress(){
 const focus=review(s),last=s.mocks[0];
 return `<section class="demo-shell"><h2>My practice</h2><p>${s.rounds} rounds · ${s.seen} questions · ${s.bolts} Bolts</p>
 <h2>Facts to try again</h2>${focus.length?'<div class="mc-review">'+focus.map(q=>'<span>'+fmt(q)+' = <b>'+q[0]*q[1]+'</b></span>').join('')+'</div>'+button('Practise these facts','math:retry'):'<p>No missed facts to practise yet.</p>'}
 <h2>My mock tests</h2>${last?s.mocks.slice(0,8).map(m=>'<p>'+new Date(m.at).toLocaleDateString('en-GB')+' · '+m.score+'/25</p>').join(''):'<p>Ask a grown-up to start a mock test from the adult screen.</p>'}</section>`;
}
const stat=(v,n)=>'<article class="panel"><div class="statval">'+v+'</div><strong>'+n+'</strong></article>';
function parentPage({centre=false}={}){
 const d=reportData(s),top=[...d.rows].sort((a,b)=>b.retry.length-a.retry.length).find(x=>x.retry.length),first=d.rows.find(x=>x.untested.length),hint=top?'Start with '+top.retry.slice(0,3).map(x=>x.a+' × '+x.b).join(', ')+'.':first?'Try the '+first.a+'× table to get more evidence.':'Keep recall fresh with a mixed round.';
 return '<section class="parent-hero"><div>'+intro(centre?'Best Brains · Centre view':'Best Brains · Parent view',centre?clean(current?.name)+'’s times tables progress':'Your child’s times tables progress','See what’s secure, what to practise and what we haven’t checked yet.')+'<div class="actions">'+(centre?'':button('Download PDF report','pdf','sun'))+'<span class="download-status" role="status"></span></div>'+(centre?'':'<p class="parent-download-note">Includes a Buddy page for your child.</p>')+'</div>'+art({...starter,wear:'clip'})+'</section>'+
 '<div class="parent-next"><section class="callout"><div><strong>What to practise next</strong><p>'+hint+'</p><small>No timer in this round.</small></div>'+'</section><section class="panel parent-speed"><div><strong>Latest five-question speed round</strong><p>'+(d.speed?d.speed.correct+' out of '+d.speed.total+' right · '+d.speed.seconds+' seconds per question.':'No five-question speed round completed yet.')+'</p><small>Speed is shown separately from the fact map.</small></div></section></div>'+
 '<div class="grid">'+stat(d.mastered+' / 11','Tables mastered in this app')+stat(d.tested+' / 121','Facts checked in practice or a mock')+stat(d.latest==null?'Not taken':d.latest+'/25','Latest practice mock')+'</div>'+
 section('Times tables map','See the evidence for every fact, not just a total score.')+
 '<div class="heatmap-panel"><ul class="heatmap-key">'+Object.entries(evidenceStyles).map(([k,v])=>'<li><b class="evidence-'+k+'">'+v.symbol+'</b> '+v.label+'</li>').join('')+'</ul><div class="heatmap-scroll" tabindex="0" role="region" aria-label="Times tables map"><table class="heatmap"><caption class="sr-only">First and second factors, with latest practice evidence</caption><thead><tr><th scope="col">Table</th>'+matrixTables.map(n=>'<th scope="col">×'+n+'</th>').join('')+'</tr></thead><tbody>'+d.rows.map(r=>'<tr><th scope="row">'+r.a+'×</th>'+r.facts.map(f=>{const k=factStatus(f),v=evidenceStyles[k],label=f.a+' × '+f.b+': '+v.label;return '<td class="evidence-'+k+'" title="'+label+'"><span aria-hidden="true">'+v.symbol+'</span><span class="sr-only">'+v.label+'</span></td>'}).join('')+'</tr>').join('')+'</tbody></table></div></div>'+
 section('Progress by times table','Select an individual table to see the facts behind its result.')+
 '<div class="report-table"><div class="report-labels"><b>Table</b><b>Tested</b><b>Secure</b><b>Latest evidence</b></div>'+d.rows.map(r=>'<details><summary><b>'+r.a+'×</b><span>'+r.tested+' / 11</span><span>'+r.secure.length+' / 11</span><span class="status-pill '+(r.label.startsWith('Mastered')?'mastered':r.retry.length?'revisit':r.tested?'building':'unseen')+'">'+r.label+'</span></summary><div class="report-details"><p><strong>Revisit:</strong> '+(r.retry.map(x=>x.a+' × '+x.b).join(', ')||'None flagged')+'</p><p><strong>Not yet tested:</strong> '+(r.untested.length===11?'All 11 facts':r.untested.map(x=>x.a+' × '+x.b).join(', ')||'None')+'</p></div></details>').join('')+'</div>'+
 '<div class="panel report-method"><h3>How we decide</h3><p>A fact is secure when it was answered correctly on the first try in its last two separate sessions. A table is mastered in this app only when all 11 of its facts are secure. This measures accuracy, not speed. It is not a school assessment.</p><p>The fact map includes dashboard games, untimed practice and mock tests. Five-question speed rounds are shown separately. '+(d.hasOlder?'Some older rounds are not included in the fact breakdown. ':'')+'Brain nicknames and practice data stay in this browser, unless you share a downloaded report.</p></div>';
}
async function downloadReport(item){
 item.disabled=true;
 const live=root.querySelector('.download-status');if(live)live.textContent='Preparing PDF…';
 try{
  const d=reportData(s),w=currentWorld(),name=brainName(),t=worldTexture(w.id),avatarUrl=(await toyImageUrl(s.profile).catch(()=>null))||'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(legacyArt(s.profile));
  const [pic,scene]=await Promise.all([logoJpeg(logoUrl),reportWorldScene(t.sprite,t.tile,avatarUrl)]),avatar=scene?null:await reportJpeg(avatarUrl,'#e6f5ff',720);
  if(role==='centre'&&!centreCanRead(family))return;
  const blob=createParentPdf(d,new Intl.DateTimeFormat('en-GB',{dateStyle:'long'}).format(new Date()),pic,{progress:childProgress(s,d),scene,avatar,avatarName:name,world:w.name}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='Best Brains - '+clean(current?.name)+' - Times Tables Progress.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);if(live)live.textContent='PDF downloaded.';
 }catch{if(live)live.textContent='Could not make the PDF. Please try again.'}finally{item.disabled=false}

}
function sheet(){
 const card=(i,solo)=>'<div class="item">'+art({...starter,[i.slot]:i.id},solo?(i.slot==='wear'?'wear':'shoes'):'')+'<span>'+i.name+'</span><small>'+(i.at?costLabel(rewardEntry(i.slot,i.id).price):'Starter')+'</small></div>';
 const cards=(k,min,max,solo=false)=>'<div class="items">'+inventory.filter(i=>i.slot===k&&i.at>=min&&i.at<=max).map(i=>card(i,solo)).join('')+'</div>';
 return '<div class="contact">'+intro('Best Brains · Asset contact sheet','My Buddy collection','Toy-style characters and gear, with consistent accessory fit points.')+'<div class="screen-only">'+button('Print or save as PDF','print','alt')+'</div>'+section('Base character','One Buddy, with unlockable colours and gear.')+'<div class="items">'+card({slot:'brain',id:'pip',name:'Best Brains Buddy',at:0},false)+'</div>'+section('Wearables','Accessories and shoes. Unlocks are permanent.')+'<div class="items">'+inventory.filter(i=>['wear','shoes'].includes(i.slot)&&i.at).map(i=>card(i,true)).join('')+'</div>'+section('Avatar upgrades','Colourways and effects, with no gameplay bonuses.')+cards('look',1,100)+section('Before & after','One character, same fit points.')+'<div class="compare"><div class="stage">'+art(starter)+'<h3>Buddy · starter</h3></div><div class="stage">'+art({...starter,wear:'phones',look:'glow',shoes:'gold'})+'<h3>Buddy · fully styled</h3><p>Beat Phones · Orbit Glow · Gold Kicks</p></div></div></div>';
}
function keypad(feedback=false,last=false){
 return '<div class="keypad" aria-label="Number pad">'+['1','2','3','4','5','6','7','8','9','Delete','0','Enter'].map(k=>feedback&&k==='Enter'?button(last?'Finish round':'Next question','next','next-key'):'<button type="button" data-key="'+k+'" '+(k==='Delete'?'aria-label="Delete last digit" ':'')+(feedback?'disabled':'')+'>'+k+'</button>').join('')+'</div>';
}
function gameView(){
 if(game.id)return mathsView(game);if(game.m)return mockQuestion(game);
 const g=game,i=g.m?.index??g.i,n=g.q.length,isPractice=g.mode==='practice',q=g.q[i],r=g.feedback?g.log.at(-1):null;
 const tag=isPractice?(g.duration?'Timed game · '+g.duration/1000+'s per question':'Practice round'):g.mode==='warm'?'Unscored warm-up':'Timed MTC mock';
 const head='<div class="gamebar"><strong>'+tag+'</strong><span>Question '+(i+1)+' of '+n+'</span></div>';
 if(g.m?.stage==='gap')return '<div class="playbox">'+head+'<section class="panel play gap"><h2>Get ready</h2><p>The next question will appear here.</p></section></div>';
 const state=r?(r.ok?'correct':'review'):'waiting';
 const foot=r?'<div class="question-status"><strong class="'+(r.ok?'message-ok':'message-guide')+'">'+(r.ok?'You got it!':r.timedOut&&!r.value?'Time’s up. Here’s the answer.':'Here’s the answer. You can try this fact again.')+'</strong><span>'+fmt(q)+' = '+(q[0]*q[1])+'</span></div>'+(!r.ok?groupsHint(q[0],q[1]):''):'<div class="question-status">'+(g.duration?'Time left: <b id="countdown">'+g.duration/1000+'</b>s.':'Take your time.')+' Press Enter to check.</div>';
 return '<div class="playbox">'+head+'<section class="panel play '+(isPractice?'practice-pad':'')+'"><div class="question" aria-label="'+q[0]+' times '+q[1]+'">'+fmt(q)+' =</div><div class="answer" id="answer" data-state="'+state+'" role="status" aria-label="Your answer">'+(g.m?.value??g.value??'')+'</div>'+((isPractice||!noPad)?keypad(!!r,i===n-1):'<p>Use the number keys, Backspace and Enter.</p>')+(isPractice?foot+button('End round','exit','text'):'')+'</section></div>';
}
const pocketBuddy=()=>'<div class="quest-pocket-buddy" aria-hidden="true">'+art(s.profile)+'</div>';
function launchView(g){
 return '<section class="round-launch panel" aria-label="Round starts in three seconds"><p class="round-launch-kicker"><span aria-hidden="true">ϟ</span> READY, BUDDY?</p><div class="round-launch-dial" aria-hidden="true"><strong class="round-launch-value" id="launch-count" data-step="'+g.launchStep+'">'+(g.launchStep||'GO!')+'</strong></div><p id="launch-caption">Get those times tables ready!</p>'+button('Cancel','exit','text')+'</section>';
}
function questView(){
 const w=currentWorld(),g=game,current=g.feedback?g.log.at(-1):null;
 const mood=current?(current.ok?'pulsing':'gentle'):g.i===0?'entry-gate':'';
 return '<div class="quest '+mood+'" style="--worldtone:'+w.tone+';--sparkcolor:'+w.spark+'">'+worldArt(w,'atmosphere')+'<div class="quest-heading"><span class="badge">'+w.name+'</span><h1>'+(tables.includes(+g.selection)?g.selection+' times table':'Multiplication practice')+'</h1>'+worldMeter(w,g.log.length,g.q.length,!!current)+(g.goUntil>performance.now()?'<span class="round-go" aria-hidden="true">GO!</span>':'')+pocketBuddy()+'</div><div class="quest-content">'+(g.launchUntil?launchView(g):gameView())+ '</div><div class="quest-buddy" aria-hidden="true">'+art(s.profile)+platform(w)+'</div></div>';
}
function rewardFinish(r){
 if(!r.earned)return intro('Round complete',r.seconds?'Time for another go?':'Practice complete','You got '+r.ok+' out of '+r.n+' right. Timed games you take part in earn Bolts and levels.')+'<section class="panel playbox"><div class="actions">'+button('Play a timed game','quick-play','sun')+button(r.seconds?'Try again':'Practise again','replay','alt')+'</div></section>';
 const w=currentWorld(),n=offer(s),ready=n&&s.bolts>=n.price, claimed=r.claimed, label=claimed?.name||n?.name;
 const show=ready&&n.slot!=='world'&&!claimed?{...s.profile,[n.slot]:n.id}:s.profile;
 const title=claimed?label+' equipped!':ready?(n.slot==='world'?'A new world is ready!':'Try on '+label):'You earned a Brain Bolt!';
 const reward=claimed?'Your new look is ready.':ready?n.name+' · '+costLabel(n.price):n?n.name+' is next. '+costLabel(n.price-s.bolts)+' to go.':'Your collection is complete.';
 const buyAction=ready&&!claimed?button(n.slot==='world'?'Unlock world · '+costLabel(n.price):'Equip · '+costLabel(n.price),'reward-equip:'+n.slot+':'+n.id,'sun'):'';
 const labResult='<div class="round-result reward-view '+(ready||claimed?'reward-card-now':'')+'" style="--sparkcolor:'+w.spark+'">'+worldArt(w,'atmosphere')+'<div class="round-result-content">'+intro(stageFinish(w),'Round complete','You got '+r.ok+' out of '+r.n+' right'+(r.seconds?' with '+r.seconds+' seconds for each question.':'.'))+'<section class="reward-workbench"><div class="reward-model">'+art(show)+platform(w)+(ready||claimed?'<span class="reward-ping" aria-hidden="true">✦</span>':'')+'</div><div class="reward-copy"><span class="bolt-chip">ϟ +1 Bolt</span><h2>'+title+'</h2><p>'+reward+'</p><div class="actions">'+buyAction+button('Keep playing','replay',ready&&!claimed?'alt':'sun')+go('My Buddy','lab','text')+'</div></div></section></div></div>';
 if(focusPrefs()&&!r.seconds)return intro('Round complete','You earned a Brain Bolt!','You got '+r.ok+' out of '+r.n+' right.')+'<section class="panel playbox"><div class="actions">'+button('Keep playing','replay')+go('My Buddy','lab','alt')+'</div></section>';
 return labResult;
}
function resultView(){
 if(result.kind==='math')return mathsResult(result);
 if(result.kind==='warm')return mockStep('Practice completed','You’ve finished the 3 practice questions. They don’t count towards your score.','Next','mock-ready');
 if(result.kind==='check-ready')return mockStep('Start the multiplication tables check','You’ll have 6 seconds to answer each of the 25 questions. Your first question appears as soon as you start.','Start now','test');
 if(result.kind==='mock-thanks')return mockStep('Check complete','Thank you. This was a practice mock, so no score has been sent to your school.','Show my practice result','mock-result');
 if(result.kind==='interrupted')return mockStep('Attempt incomplete','The attempt was interrupted, so it wasn’t recorded or scored.','Return to MTC Mock','go:mock');
 const r=result;
 if(r.kind==='practice')return rewardFinish(r);
 return go('Back to family dashboard','family','text')+intro('Mock complete','Your rehearsal result','These are your practice results, not an official MTC score.')+'<section class="panel playbox play"><div class="bigstat">'+r.score+'/25</div><p>Correct in this mock</p><div class="list" style="justify-content:center">'+(r.miss.length?r.miss.slice(0,10).map(factTag).join(''):'<span class="fact">No missed facts</span>')+'</div><p>'+ (r.miss.length?'Try a short round on the facts you missed.':'Keep your recall fresh with a mixed round.')+'</p><div class="actions" style="justify-content:center;margin-top:1.05rem">'+go('View progress and speed','parents')+' '+go('Run another rehearsal','mock','alt')+'</div></section>';
}

let role='guest',family={...initialFamily},step=0,period=7,stage='',owner='',centre='',current=null;
let db;
try{db=readDirectory()}catch{db={parents:[],pupils:[]}}
const parentAccount=()=>db.parents.find(x=>x.id===owner);
function selectPupil(pupil){
 current=pupil||null;
 family={registered:!!current,linked:!!current?.centre};
 storage=current?progressKey(current.id):legacyKey;
 s=blank();
 try{const previous=JSON.parse(localStorage.getItem(storage));if(previous?.profile&&previous?.facts)s=previous}catch{}
 migrateRewards(s);migrateProgress(s);
}
function openProfile(next,pupil){
 stage='';selectPupil(pupil);pickRole(next);
}
function commitDirectory(next){
 localStorage.setItem(directoryKey,JSON.stringify(next));db=next;
}
function handleAccount(data){
 db=readDirectory();
 if(stage==='child'||stage==='parent'){
 const found=(stage==='parent'?db.parents:db.pupils).find(x=>x.id===data.code);
 if(!found)return 'Check your six-digit code and use the same browser you registered in.';
 if(stage==='child')openProfile('child',found);
 else{owner=found.id;openProfile('parent',db.pupils.find(x=>x.owner===owner))}
 }else if(stage==='register'||stage==='existing'){
 const name=clean(data.name),existing=stage==='existing';
 const parent=existing?db.parents.find(x=>x.id===data.code):{id:newCode(db),name:clean(data.parent)};
 if(!parent)return 'Check your parent code and use the browser where you registered.';
 if(parent.name.length<2||name.length<2)return 'Use at least two letters for each nickname.';
 if(db.pupils.some(x=>x.owner===parent.id&&x.name.toLowerCase()===name.toLowerCase()))return 'Choose a different nickname for each child.';
 const next={parents:existing?db.parents:[...db.parents,parent],pupils:[...db.pupils]};
 const pupil={id:newCode(next),owner:parent.id,name,centre:centres.includes(data.centre)?data.centre:''};
 next.pupils.push(pupil);commitDirectory(next);owner=parent.id;
 selectPupil(pupil);stage='registered';render({focus:true});
 }else if(stage==='centre'&&centres.includes(data.centre)){
 centre=data.centre;openProfile('centre',db.pupils.find(x=>x.centre===centre));
 }else if(stage==='add'&&parentAccount()){
 const name=clean(data.name);if(name.length<2)return 'Choose a nickname with at least two letters.';
 if(db.pupils.some(x=>x.owner===owner&&x.name.toLowerCase()===name.toLowerCase()))return 'Choose a different nickname for each child.';
 const pupil={id:newCode(db),owner,name,centre:centres.includes(data.centre)?data.centre:''};
 commitDirectory({...db,pupils:[...db.pupils,pupil]});openProfile('parent',pupil);
 }else if(stage==='link'&&centres.includes(data.centre)){setCentre(data.centre)}
}
function setCentre(name){
 if(role!=='parent'||!current||current.owner!==owner)return;
 db=readDirectory();
 const pupil={...current,centre:name};
 commitDirectory({...db,pupils:db.pupils.map(x=>x.id===pupil.id?pupil:x)});
 if(!name){delete s.assigned;delete s.lastTask;save()}
 openProfile('parent',pupil);
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='trial-form')return;
 e.preventDefault();
 try{const message=handleAccount(Object.fromEntries(new FormData(e.target)));if(message)document.getElementById('trial-error').textContent=message}
 catch{const error=document.getElementById('trial-error');if(error)error.textContent='Could not save this trial. Check browser storage and try again.'}
});
const strip=()=>'<div class="demo-strip"><span>Trial · '+(role==='child'?clean(current?.name):role)+' view</span>'+(!game?button('Show me around','tour'):'')+(role==='parent'&&page!=='family'&&!game?go('Family dashboard','family'):'')+button('Switch role','switch-role')+'</div>';
function registered(){
 return `<section class="db-auth"><div class="db-panel"><small>BEST BRAINS · LOCAL TRIAL</small><h1>Child registered</h1>
 <p>${clean(current.name)} · ${current.centre?'Registered at '+current.centre+'. Tutors can now see this child’s progress.':'Home practice only.'}</p>
 <p>Keep these codes for your next visit in this browser.</p>
 <div class="login-codes"><span>Adult code <b>${owner}</b></span><span>Child code <b>${current.id}</b></span></div>
 <button class="db-btn gold" data-do="open-family">Open family dashboard</button>
 <button class="db-btn pale" data-do="switch-role">Back to log in</button></div></section>`;
}
function login(){
 const choices=[['child','Child'],['parent','Adult'],['centre','Centre']];
 return `<section class="launch" aria-labelledby="club-title">
  <div class="mc-welcome"><img src="${logoUrl}" alt="Best Brains"><h1 id="club-title">Times Tables <span>Club</span></h1><p>Practise your 2 to 12 times tables</p><div class="mc-friends" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>  <div class="mc-login"><h2>${stage==='logins'?'Who’s logging in?':'Welcome'}</h2>
  <div class="logons">${stage==='logins'?choices.map(([id,label])=>`<button type="button" data-do="role:${id}">${label} login</button>`).join(''):'<button type="button" data-do="stage:logins">Log in</button><button type="button" data-do="stage:register">Register</button>'}</div>
  ${stage==='logins'?'<button class="db-btn pale login-back" data-do="stage:back">Back</button>':''}
  <div class="launch-sign">Local trial · Use fictional details only</div></div>
 </section>`;
}
function familyPage(){
 const allowed=role==='parent'?family.registered:centreCanRead(family);
 const directory=roster(db,role,owner,centre,current);
 if(role==='parent'&&!current)return directory+'<section class="db-panel" data-guide="start"><h1>Register your first child</h1><p>Keep your parent code for your next visit. Each child gets a separate code, maths record and Buddy.</p><p>Choose home practice or a centre. Registering at a centre automatically gives its tutors access to your child’s progress.</p><button class="db-btn gold" data-do="stage:add">Register a child</button></section>';
 return directory+dashboard(s,family,role,period,clean(current?.name),centre||current?.centre)+(allowed?'<details class="db-detail"><summary>Full report and multiplication fact map</summary>'+parentPage({centre:role==='centre'})+'</details>':'');
}
const tourDialog=document.createElement('dialog');
tourDialog.id='child-tour';
tourDialog.className='demo-tour';
tourDialog.setAttribute('aria-labelledby','tour-title');
tourDialog.setAttribute('aria-describedby','tour-copy');
document.body.append(tourDialog);
let tourTarget=null, tourExample=false, tourFlow=[];
function positionTour(){
 if(!tourDialog.open||!tourTarget?.isConnected)return;
 const b=tourTarget.getBoundingClientRect(),w=tourDialog.clientWidth,h=tourDialog.clientHeight;
 const spot=tourDialog.querySelector('.tour-spot'),card=tourDialog.querySelector('.tour-card');
 const pad=4,gap=14,edge=10;
 const left=Math.max(0,b.left-pad),top=Math.max(0,b.top-pad),
 right=Math.min(w,b.right+pad),bottom=Math.min(h,b.bottom+pad);
 if(bottom<=top||right<=left)return;
 Object.assign(spot.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
 const cw=card.offsetWidth, below=Math.max(0,h-bottom-gap-edge), above=Math.max(0,top-gap-edge);
 card.style.maxHeight=(h-2*edge)+'px';
 const ch=card.offsetHeight;
 const side=right+gap+cw+edge<=w?'right':left-gap-cw>=edge?'left':null;
 const useSide=side&&below<ch&&above<ch;
 let x,y,direction;
 if(useSide){
  x=side==='right'?right+gap:left-gap-cw;
  y=Math.min(h-ch-edge,Math.max(edge,(top+bottom-ch)/2));
  direction=side==='right'?'left':'right';
 }else{
  const useBelow=below>=ch||below>=above;
  const available=useBelow?below:above;
  card.style.maxHeight=Math.max(70,available)+'px';
  x=Math.max(edge,Math.min(w-cw-edge,(left+right-cw)/2));
  y=useBelow?bottom+gap:top-gap-card.offsetHeight;
  direction=useBelow?'up':'down';
 }
 Object.assign(card.style,{left:x+'px',top:Math.max(edge,y)+'px'});
 card.dataset.side=direction;
}
function openTour(n=0){
 if(role==='guest'||(game&&!tourExample))return;
 if(n===0||!tourDialog.open)tourFlow=guideFor(role,family);
 if(!tourFlow[n])return;
 step=n;
 const item=tourFlow[n];
 leave();tourExample=!!item.example;
 page=item.page;
 preview=null;worldPreview=null;note='';
 history.replaceState(null,'','#'+page);
 if(tourExample){
  // A real question screen, with no timer, keyboard scoring or saved results.
  game={mode:'practice',selection:'2',quiet:true,q:[[2,3]],i:0,log:[],value:'',feedback:false,duration:0,deadline:Infinity};
 }
 render();
 tourTarget=root.querySelector(item.target);
 if(!tourTarget){dismissTour();return}
 tourDialog.innerHTML='<div class="tour-spot" aria-hidden="true"></div><section class="tour-card"><span class="demo-tag">Quick tour · '+(step+1)+' of '+tourFlow.length+'</span><h2 id="tour-title" tabindex="-1">'+item.title+'</h2><p id="tour-copy">'+item.copy+'</p><div class="actions">'+(step?button('Back','tour-back','alt'):'')+button(step===tourFlow.length-1?'Done':'Next','tour-next')+button('Skip tour','tour-close','text')+'</div></section>';
 if(!tourDialog.open)tourDialog.showModal();
 tourTarget.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 positionTour();
 tourDialog.querySelector('h2').focus({preventScroll:true});
 requestAnimationFrame(positionTour);
}
function dismissTour(){
 try{localStorage.setItem('bb-role-demo-tour-'+role+'-seen','1')}catch{}
 tourDialog.close();tourTarget=null;
 if(tourExample){tourExample=false;leave();render()}
 root.querySelector('[data-do="tour"]')?.focus({preventScroll:true});
}
tourDialog.addEventListener('cancel',e=>{e.preventDefault();dismissTour()});
window.addEventListener('resize',()=>{if(tourDialog.open){tourTarget?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});positionTour()}});
window.addEventListener('scroll',positionTour,{passive:true});
function pickRole(r){
 role=roles.includes(r)?r:'guest';

 rout(homePage(role,''));
 if(role!=='guest'&&(role==='child'||current)){let seen=false;try{seen=!!localStorage.getItem('bb-role-demo-tour-'+role+'-seen')||(role==='child'&&!!localStorage.getItem('bb-role-demo-tour-seen'))}catch{}if(!seen)openTour();}
}

function render({focus=false}={}){
 page=homePage(role,page);
 const active=(role==='child'||role==='parent')&&!!game,isMock=active&&game.mode!=='practice',mockPage=isMock||page==='mock',scene=!isMock&&((active&&!game.quiet)||(!result&&!active&&['home','practice','lab','worlds'].includes(page)));document.body.classList.toggle('mock',mockPage);document.body.classList.toggle('mtc-ui',mockPage);document.body.classList.toggle('reduce-motion',!!s.reduceMotion||focusPrefs());document.body.classList.toggle('scene-page',scene);document.body.dataset.area=isMock?'mock':page;
 let body=stage==='logins'?login():stage==='registered'?registered():stage?accountForm(stage,db,parentAccount()):active?((isMock||game.quiet)?gameView():questView()):result?resultView():({home,lab,practice,mock,progress:notebook,assets:sheet,worlds:worldPicker,parents:familyPage,login,family:familyPage,centre:familyPage})[page]();
 root.innerHTML=(scene?worldArt(currentWorld(),'page-scenery'):'')+(role==='guest'||stage?'':strip())+(role==='child'&&!mockPage?header():'')+
 '<main id="main" tabindex="-1">'+body+'</main>'+(role==='guest'?'':'<footer><span>Best Brains · Demo data only</span></footer>');
 if(focus){let heading=root.querySelector('h1')||root.querySelector('main');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});window.scrollTo(0,0)}}
}
function announce(msg){say.textContent=msg}
function stop(){clearInterval(clock);clock=null}
function leave(){stop();game=null;result=null}
function rout(p){p=homePage(role,p);if(p==='mock'&&!family.registered)p='family';leave();preview=null;worldPreview=null;note='';page=p;if(location.hash!=='#'+p)history.pushState(null,'','#'+p);render({focus:true})}
function shuffleUnique(q,n){let seen=new Set();return q.filter(x=>!seen.has(key(x))&&seen.add(key(x))).slice(0,n)}
function practiceQ(k){
 if(k==='focus'||k==='speed-focus'){
  const next=childProgress(s).targets;
  const target=next.map(x=>[x.a,x.b]),blend=target.length?shuffle(all.filter(q=>q[0]===target[0][0])):shuffle(all);
  return shuffleUnique([...target,...blend,...shuffle(all)],5);
 }
 if(tables.includes(+k))return shuffle(all.filter(q=>q[0]===+k)).slice(0,5);
 let needs=k==='mockmiss'?s.lastMiss:k==='tricky'?[...s.lastMiss,...trouble()]:[];
 return shuffleUnique([...needs,...shuffle(all)],5);
}
function startPractice(k,{seconds,main=false}={}){if(role!=='child')return;leave();page='practice';const duration=(seconds??practiceSeconds(pace,focusPrefs(),k))*1000,now=performance.now();game={startedAt:duration?null:now,questionAt:now,hiddenMs:0,mode:'practice',selection:k,quiet:!main&&focusPrefs()&&!duration,q:practiceQ(k),i:0,log:[],value:'',feedback:false,duration,deadline:Infinity,launchStep:3,launchUntil:duration?performance.now()+3000:0};render({focus:true});if(duration)announce('Round starts in 3');clock=setInterval(tick,40)}
function startMock(mode){if(role!=='parent'||!family.registered)return;leave();page='mock';const q=mode==='warm'?[[2,3],[5,4],[3,8]]:form(),now=performance.now();game={mode,q,startedAt:now,m:run(q,{start:now})};render({focus:true});clock=setInterval(tick,30)}
function recordDemoSession(g,answers,mode,timed){
 const pending=new Map(review(s).map(q=>[key(q),q]));
 for(const r of answers){if(r.ok)pending.delete(key(r.q));else pending.set(key(r.q),r.q)}
 s.reviewQueue=[...pending.values()];
 const correctAnswers=answers.filter(r=>r.ok),times=correctAnswers.map(r=>r.responseMs).filter(Number.isFinite);
 const durationMs=Math.max(0,Math.round(performance.now()-(g.startedAt??performance.now())-(g.hiddenMs??0)));
 const data={activity:g.title,at:Date.now(),durationMs,correct:correctAnswers.length,total:answers.length,mode,timed,avgResponseMs:timed&&times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):null};
 s.demoSessions=[data,...(Array.isArray(s.demoSessions)?s.demoSessions:[])].slice(0,100);
}
function endMock(){
 let g=game;stop();game=null;
 if(g.mode==='warm'){result={kind:'warm'};render({focus:true});return}
 let hist=g.m.history,miss=hist.filter(i=>!i.ok).map(i=>i.q);
 result={kind:'mock-thanks',score:hist.length-miss.length,miss};s.mocks.unshift({score:result.score,at:Date.now()});s.mocks=s.mocks.slice(0,20);s.lastMiss=miss;recordEvidence(s,hist,'mock');recordDemoSession(g,hist,'mock',true);save();render({focus:true});
}
function afterMock(){if(game.m.stage==='finished')endMock();else render({focus:true})}
function practiceLock(force=false){
 const g=game;if(g.feedback||(!force&&!g.value))return;
 const q=g.q[g.i],ok=correct(q,g.value);g.log.push({q,value:g.value,ok,timedOut:force,responseMs:g.duration?Math.min(g.duration,Math.max(0,performance.now()-g.questionAt)):null});g.feedback=true;
 if(!ok&&!g.duration){const later=g.q.findIndex((x,i)=>i>=g.i+2&&key(x)===key(q));if(later<0&&g.i<g.q.length-2){g.q[g.q.length-1]=q}}
 render();root.querySelector('[data-do=next]')?.focus({preventScroll:true});announce(ok?'Correct':'The answer is '+q[0]*q[1]);
}
function nextPractice(){const g=game;if(!g?.feedback)return;if(g.i===g.q.length-1){const seconds=g.duration/1000;practiceDone(s,g.log,{seconds});const speed=speedRound(seconds,g.log);if(speed){s.latestSpeed=speed;s.speedRounds=(s.speedRounds??0)+1}else if(!seconds)recordEvidence(s,g.log,'practice');else s.speedRounds=(s.speedRounds??0)+1;recordDemoSession(g,g.log,'practice',!!seconds);save();result={kind:'practice',n:g.log.length,ok:g.log.filter(x=>x.ok).length,selection:g.selection,seconds,earned:!!speed};game=null;stop();render({focus:true});return}g.i++;g.feedback=false;g.value='';g.questionAt=performance.now();g.deadline=g.duration?g.questionAt+g.duration:Infinity;render({focus:true})}
function tick(){
 if(!game)return;
 let now=performance.now(),g=game;
 if(g.id){
  const c=root.querySelector('#mc-timer'),left=Math.max(0,Math.ceil((g.deadline-now)/1000));
  if(c&&c.textContent!==String(left))c.textContent=left;
  if(now>=g.deadline)submitMaths(g,now);return;
 }
 if(g.launchUntil){
  if(now>=g.launchUntil){
   g.launchUntil=0;g.startedAt=now;g.questionAt=now;g.goUntil=now+650;g.deadline=now+g.duration;render({focus:true});announce('Go. '+fmt(g.q[0]));return;
  }
  const step=Math.max(0,Math.ceil((g.launchUntil-now)/1000));
  if(step!==g.launchStep){
   g.launchStep=step;
   const dial=root.querySelector('#launch-count');
   if(dial){const badge=dial.cloneNode();badge.textContent=step||'GO!';badge.dataset.step=step;dial.replaceWith(badge)}

   if(step)announce(String(step));
  }
  return;
 }
 if(g.goUntil&&now>=g.goUntil){g.goUntil=0;root.querySelector('.round-go')?.remove()}
 if(g.m){let event=g.m.tick(now);if(event==='locked')afterMock();else if(event==='next'){render({focus:true});announce(fmt(g.q[g.m.index]))}else{const c=root.querySelector('#mtc-time');if(c)c.textContent=Math.max(0,Math.ceil((g.m.deadline-now)/1000));}}
 else if(g.duration&&!g.feedback){let t=Math.max(0,Math.ceil((g.deadline-now)/1000)),c=document.querySelector('#countdown');if(c&&c.textContent!==String(t))c.textContent=t;if(now>=g.deadline)practiceLock(true)}
}
function enterKey(k){
 if(!game||game.launchUntil)return;const now=performance.now(),g=game;
 if(g.id){
  if(!g.ready||g.feedback||g.id==='product')return;
  if(now>=g.deadline||k==='Enter')return submitMaths(g,now);
 }
 if(g.m){if(g.m.stage!=='question')return;if(now>=g.m.deadline){tick();return}if(k==='Enter'){if(g.m.lock(now))afterMock();return}g.m.input(k,now)}
 else{if(g.feedback){if(k==='Enter')nextPractice();return}if(now>=g.deadline){tick();return}if(k==='Enter'){practiceLock();return}if(k==='Delete'||k==='Backspace')g.value=g.value.slice(0,-1);else if(/^\d$/.test(k)&&g.value.length<3)g.value+=k}
 const a=document.querySelector('#answer');if(a)a.textContent=g.m?.value??g.value;
}
document.addEventListener('click',e=>{
 let k=e.target.closest('[data-key]');if(k){enterKey(k.dataset.key);return}
 let item=e.target.closest('[data-do]');if(!item)return;e.preventDefault();let [op,a,b]=item.dataset.do.split(':');
 if(op==='role'&&role==='guest'){stage=a;render({focus:true});return}
 if(op==='open-family'&&stage==='registered'){openProfile('parent',current);return}
 if(op==='stage'){stage=a==='back'?(roles.includes(stage)?'logins':''):a;render({focus:true});return}
 if(op==='guest-play'){openProfile('child',{id:'guest',name:'Guest',centre:''});return}
 if(op==='legacy'){owner='legacy';openProfile(a,db.pupils.find(x=>x.id==='legacy'));return}
 if(op==='pupil'){
 const pupil=pupilsFor(db,role,owner,centre).find(x=>x.id===a);
 if(pupil)openProfile(role,pupil);return;
 }
 if(op==='switch-role'){const returnToLogin=stage==='registered';if(game&&!confirm('Leave this round? It won’t be saved.'))return;owner='';centre='';period=7;openProfile('guest',null);if(returnToLogin){stage='logins';render({focus:true})}return}
 if(op==='tour'){openTour();return}
 if(op==='tour-back'){openTour(step-1);return}
 if(op==='tour-next'){if(step===tourFlow.length-1)dismissTour();else openTour(step+1);return}
 if(op==='tour-close'){dismissTour();return}
 if(op==='family'&&a==='unlink'){setCentre('');return}
 if(op==='period'&&[0,7,28].includes(+a)&&(role==='parent'||role==='centre')){period=+a;render();return}
 if(op==='pdf'&&role==='centre'&&centreCanRead(family)){downloadReport(item);return}
 if(op==='coach'&&role==='parent'&&family.registered&&(a==='daily'||tables.includes(+a))){
  role='child';owner='';
  leave();page='practice';game=makeRound(s,a);game.quiet=true;history.pushState(null,'','#practice');render({focus:true});return;
 }
 if(op==='assign'&&role==='centre'&&centreCanRead(family)&&(!+a||tables.includes(+a))){s.assigned=+a;save();render();root.querySelector('[data-guide="assignment"]')?.scrollIntoView({block:"nearest"});return}
 if(role==='child'){
  if(op==='math'&&(Object.hasOwn(titles,a)||tables.includes(+a))){
   const round=makeRound(s,a);if(!round)return;
   leave();page='practice';game=round;game.quiet=true;render({focus:true});return;
  }
  if(op==='begin'&&game?.id&&!game.ready){
   const now=performance.now();game.startedAt=now;game.ready=true;
   game.deadline=game.id==='minute'?now+60000:Infinity;
   beginQuestion(game,now);if(Number.isFinite(game.deadline))clock=setInterval(tick,50);return;
  }
  if(op==='choose'&&game?.id==='product'&&!game.feedback&&game.options.includes(+a)){game.value=a;submitMaths(game,performance.now());return}
  if(op==='advance'&&game?.id&&game.feedback){advanceMaths(game,performance.now());return}
 }
 if(role!=='child' && !(op==='go'||(role==='parent'&&['pdf','warm','mock-ready','test','mock-result'].includes(op))))return;

 if(op==='go'){if(game&&!confirm('Leave this round? It won’t be saved.'))return;rout(a)}
 if(op==='tab'&&Object.hasOwn(namesSlot,a)){tab=a;note='';preview=null;render();root.querySelector('[data-do="tab:'+a+'"]')?.focus()}
 if(op==='equip'&&Object.hasOwn(namesSlot,a)){
  const i=getItem(a,b);if(!i)return;
  if(!owned(s,i)){preview=i;note=i.name+' · '+rewardHint(i.slot,i)+'.'}else{s.profile[i.slot]=i.id;preview=null;note=i.name+' equipped.';save()}render();root.querySelector('[data-do="'+item.dataset.do+'"]')?.focus({preventScroll:true});
 }
 if(op==='practise')startPractice(a);
 if(op==='untimed-picker'){pace=0;rout('practice')}
 if(op==='quick-play')startPractice(s.rounds?'speed-focus':'2',{seconds:a==='6'?6:10,main:true});
 if(op==='replay'&&result?.kind==='practice')startPractice(result.selection,{seconds:result.seconds});
 if(op==='paint'&&validToyColour(a)){const colour=rewardEntry('colour',a);if(colour&&!owned(s,colour)){preview=colour;note='';announce('Previewing '+colour.name+'. '+rewardHint('colour',colour)+'.')}else{s.profile.colour=a;preview=null;note='';save();announce(toyColour(s.profile).name+' equipped.')}render();root.querySelector('[data-do="paint:'+a+'"]')?.focus({preventScroll:true});}
 if(op==='reward-equip'&&result?.kind==='practice'){
  const n=offer(s,rewardTrack(a));if(!n||!buy(s,a,b))return;
  if(a==='world')s.world=b;else s.profile[a]=b;
  result.claimed=n;save();render({focus:true});announce(n.name+' equipped. '+costLabel(s.bolts)+' remaining.');
 }
 if(op==='world'){
  const chosen=getWorld(a);
  if(owned(s,{...chosen,slot:'world'})){s.world=chosen.id;save();worldNote=chosen.name+' equipped for practice.'}else worldPreview=chosen;
  render();(worldPreview?root.querySelector('[data-do=closepreview]'):root.querySelector('[data-do="world:'+chosen.id+'"]'))?.focus({preventScroll:true});
 }
 if(op==='closepreview'){let id=worldPreview?.id;worldPreview=null;render();root.querySelector('[data-do="world:'+id+'"]')?.focus({preventScroll:true})}
 if(op==='buy'){
  const name=offer(s,rewardTrack(a))?.name;
  if(!buy(s,a,b))return;
  if(a==='world'){s.world=b;worldNote=name+' equipped for practice.';rout('worlds')}else{s.profile[a]=b;if(Object.hasOwn(namesSlot,a))tab=a;rout('lab');note=name+' bought and equipped.'}
  save();render();announce(name+' bought. '+costLabel(s.bolts)+' remaining.');
 }
 if(op==='alias-shuffle'){
  const fields=root.querySelector('#brain-name-form').elements;
  brainNameParts.forEach((parts,i)=>{const field=fields.namedItem('part'+i);field.selectedIndex=(field.selectedIndex+1+Math.floor(Math.random()*(parts.length-1)))%parts.length});
  announce('Name suggestion: '+fields.part0.value+' '+fields.part1.value+'. Select Save Buddy name to keep it.');
 }
 if(op==='alias-reset'){delete s.brainAlias;save();render();root.querySelector('#brain-name-form select')?.focus({preventScroll:true});announce('Using '+brainName()+'.')}
 if(op==='pdf')downloadReport(item);
 if(op==='warm')startMock('warm');
 if(op==='mock-ready'&&result?.kind==='warm'){result={kind:'check-ready'};render({focus:true})}
 if(op==='test'&&result?.kind==='check-ready')startMock('test');
 if(op==='mock-result'&&result?.kind==='mock-thanks'){result.kind='mock';render({focus:true})}
 if(op==='next')nextPractice();
 if(op==='exit'&&game?.id){if(!game.ready||confirm('End this round without saving?'))rout('home');return}
 if(op==='exit'&&(game?.launchUntil||confirm('End this round? It won’t be saved.')))rout('practice');
 if(op==='reset'&&confirm('Reset this browser’s demo avatar and progress?')){s=blank();migrateRewards(s);save();rout('home')}
 if(op==='print')print();
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='brain-name-form')return;
 e.preventDefault();const data=new FormData(e.target),pair=[data.get('part0'),data.get('part1')];
 if(!savedBrainAlias(pair))return;
 s.brainAlias=pair;save();preview=null;note='Buddy name saved.';render();root.querySelector('#brain-name-form button[type=submit]')?.focus({preventScroll:true});announce(brainName()+' saved.');
});
document.addEventListener('change',e=>{if(e.target.name==='pace')pace=Number(e.target.value);if(e.target.id==='noPad')noPad=e.target.checked;if(e.target.id==='reduceMotion'){s.reduceMotion=e.target.checked;save();document.body.classList.toggle('reduce-motion',!!s.reduceMotion||focusPrefs())}if(e.target.id==='focusMode'){s.focusMode=e.target.checked;save();render();root.querySelector('#focusMode')?.focus({preventScroll:true})}});
document.addEventListener('keydown',e=>{if(tourDialog.open)return;if(worldPreview&&e.key==='Escape'){root.querySelector('[data-do=closepreview]')?.click();return}if(!game||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(e.key==='Enter'&&e.target.closest?.('button:not([data-key]),button[data-key=Enter]'))return;if(/^\d$/.test(e.key)||['Backspace','Delete','Enter'].includes(e.key)){e.preventDefault();enterKey(e.key)}});
document.addEventListener('visibilitychange',()=>{if(!game)return;if(document.hidden&&game.id&&Number.isFinite(game.deadline)){leave();rout('home');announce('Timed round stopped because you left the page.');return}if(document.hidden&&game.m){leave();result={kind:'interrupted'};render();return}if(document.hidden){game.hiddenAt=performance.now()}else if(game.hiddenAt!=null){game.hiddenMs=(game.hiddenMs??0)+Math.max(0,performance.now()-Math.max(game.hiddenAt,game.startedAt??game.hiddenAt));game.hiddenAt=null}});
window.addEventListener('storage',e=>{
 if(e.key!==storage&&e.key!==directoryKey&&e.key!==null)return;
 try{
  db=readDirectory();
  if(role==='centre'||role==='parent'){
    const list=pupilsFor(db,role,owner,centre);
    selectPupil(list.find(x=>x.id===current?.id)||list[0]);
  }else if(current){
    current=db.pupils.find(x=>x.id===current.id)||current;
    family={registered:true,linked:!!current.centre};
  }
  const latest=JSON.parse(localStorage.getItem(storage));
  if(latest?.profile&&latest.facts)s=latest;
  if(tourDialog.open)dismissTour();
  if(!game)render();
 }catch{}
});
window.addEventListener('popstate',()=>{if(tourDialog.open)dismissTour();rout(location.hash.slice(1)||'home')});
document.body.classList.add('demo-app');page=homePage(role,location.hash.slice(1));render();
