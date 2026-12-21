export const roles = ['child', 'parent', 'centre'];
export const routes = {
  child: ['home','practice','lab','worlds','progress'],
  parent: ['family','parents','mock'],
  centre: ['centre']
};
export const defaultPage = {child:'home',parent:'family',centre:'centre',guest:'login'};
export const canOpen = (role, page) => role === 'guest' ? page === 'login' : (routes[role]?.includes(page) ?? false);
export const homePage = (role, requested) => canOpen(role,requested) ? requested : (defaultPage[role] ?? 'login');
export const initialFamily = {registered:false,linked:false,shared:false};
export function changeFamily(family, action) {
  if (action === 'add') return {...family,registered:true};
  if (!family.registered) return family;
  if (action === 'link') return {...family,linked:true,shared:false};
  if (action === 'unlink') return {...family,linked:false,shared:false};
  if (action === 'share' && family.linked) return {...family,shared:!family.shared};
  return family;
}
export const centreCanRead = f => f.registered && f.linked && f.shared;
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
 if(role==='parent')return [
  {page:'family',target:'[data-guide="learner"]',title:'Your child’s profile',copy:family.registered?'Open the report here. You keep access whether or not you share it with a centre.':'Add the sample child to try a report. Real names and contact details aren’t needed.'},
  {page:'family',target:'[data-guide="centre-link"]',title:'Choose what the centre sees',copy:'Linking a centre does not share the report. You can turn sharing on or off whenever you want.'},
  {page:'family',target:'[data-guide="mock"] h2',title:'Run the Year 4 rehearsal',copy:'There are 3 warm-ups, then 25 scored questions with 6 seconds each. Results stay in the demo and are not sent to school.'},
  ...(family.registered?[
  {page:'parents',target:'[data-analytics="summary"] h2',title:'See time played and results',copy:'See completed rounds, time played and accuracy. Example history is labelled separately from rounds played in this browser.'},
  {page:'parents',target:'[data-analytics="speed"] h3',title:'Track how recall develops',copy:'This chart times correct answers in timed rounds. Compare it with accuracy, so getting faster never hides mistakes.'}
  ]:[])
 ];
 if(role==='centre')return [
  {page:'centre',target:'[data-guide="centre-overview"]',title:'Your centre analytics',copy:'Start here to see how many learners have shared reports with this centre.'},
  ...(centreCanRead(family)?[
   {page:'centre',target:'.mc-assign',title:'Set times tables practice',copy:'Choose a table to add ten questions to the child’s home screen on this device.'},
   {page:'centre',target:'[data-analytics="summary"] h2',title:'Check participation',copy:'Review rounds completed and time played for this learner. Example history is labelled separately.'},
   {page:'centre',target:'[data-analytics="accuracy"] h3',title:'Look for changes over time',copy:'Compare accuracy and response speed. If a parent stops sharing, the learner’s report disappears from this view.'}
  ]:[{page:'centre',target:'[data-guide="no-shares"] h2',title:'Reports are private by default',copy:'Linking a learner is not enough. A parent must also turn on report sharing before you can view their analytics.'}])
 ];
 return [];
}
