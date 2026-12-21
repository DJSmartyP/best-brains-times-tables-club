export const roles = ['child', 'parent', 'centre'];
export const routes = {
  child: ['home','practice','lab','worlds','progress'],
  parent: ['family','parents','mock'],
  centre: ['centre']
};
export const defaultPage = {child:'home',parent:'family',centre:'centre',guest:'login'};
export const canOpen = (role, page) => role === 'guest' ? page === 'login' : (routes[role]?.includes(page) ?? false);
export const homePage = (role, requested) => canOpen(role,requested) ? requested : (defaultPage[role] ?? 'login');
export const initialFamily={registered:false,linked:false};
export function normaliseFamily(data){
 const registered=data?.registered===true;
 return {registered,linked:registered&&data.linked===true};
}
export function changeFamily(family,action){
 if(action==='enrol')return {registered:true,linked:true};
 if(action==='add')return {...family,registered:true};
 if(action==='link'&&family.registered)return {...family,linked:true};
 if(action==='unlink')return {...family,linked:false};
 return family;
}
export const centreCanRead=f=>f.registered===true&&f.linked===true;

export const tutorial = [
 {page:'home',target:'.mc-hero button',title:'Try a times tables check',copy:'Answer 25 questions. You get 6 seconds for each one. This is just for practice.'},
 {page:'home',target:'.mc-card.daily',title:'Warm up with 10 questions',copy:'Try a mix of times tables. Take as long as you need.'},
 {page:'home',target:'.mc-board',title:'Pick a times table',copy:'Tap a number to try 10 questions. Your score shows which tables to practise next.'},
 {page:'home',target:'.mc-latest button',title:'See how you’re doing',copy:'Your maths notebook shows your scores and the facts you can try again.'},
  {page:'home',target:'nav [data-do="go:practice"]',title:'Choose your speed',copy:'Tap Games to try five questions with or without a timer.'},
  {page:'practice',target:'.pace-options label:has([value="0"])',title:'Take your time',copy:'Pick No timer to practise without a clock.'},
  {page:'practice',target:'.tables [data-do="practise:2"]',title:'Choose a table',copy:'Tap 2× to practise your 2 times table. Each round has five questions.'},
  {page:'practice',example:true,target:'[data-key="Enter"]',title:'Send your answer',copy:'Tap the numbers or use your keyboard. Press Enter when your answer is ready.'},
  {page:'practice',target:'.bolts',title:'Earn a Bolt',copy:'Finish a timed round to earn a Bolt. You don’t have to get every answer right.'},
  {page:'lab',target:'.name-disclosure summary',title:'Name your Buddy',copy:'Tap here and choose two words to make a name.'},
  {page:'lab',target:'.buddy-colour',title:'Try a colour',copy:'Tap a colour to see it on your Buddy. Use Bolts to unlock new colours.'}
];

export function guideFor(role,family) {
 if(role==='child')return tutorial;
 const page=role==='centre'?'centre':'family';
 const tip=(name,title,copy)=>({page,target:'[data-guide="'+name+'"]',title,copy});
 const centre=role==='centre';
 if(centre&&!centreCanRead(family))return [tip('no-shares','Register a pupil','Choose Adult logon and register a child at this centre. Their maths progress will appear here automatically.')];
 const enrol=tip('centre-link','Centre registration','Registering gives the centre access to existing and future maths results. Unlink the child to end access. You keep your report.');
 if(!family.registered)return [tip('start','Add a child','Keep your parent code. Register a child for home practice or select a centre.')];
 return [
 tip('learner',centre?'Centre dashboard':'Family dashboard','Download the full progress report here. The summary below covers the last seven days by default.'),
 tip('next',centre?'Plan the next lesson':'Practise together','Review the suggested facts and '+(centre?'set ten questions for the pupil.':'launch ten questions in child view.')),
 centre?tip('assignment','Follow up on homework','Set a table, cancel an outstanding task or see the score from the last completed assignment.'):tip('mock','Run a mock check','Start with three warm-ups, followed by 25 scored questions. Each question allows six seconds.'),
 tip('tables','Find tricky multiplication facts','Open a table to see which answers need more practice. Two correct sessions in a row make a fact secure.'),
 ...(centre?[]:[enrol]),
 {page,target:'[data-analytics="speed"] h3',title:'Track recall',copy:'Compare the time taken for correct answers with accuracy. Only completed rounds in this browser are shown.'}
 ];
}
