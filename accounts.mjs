// Local trial only. Codes select fictional profiles in this browser.
export const directoryKey='bb-trial-directory-v1',legacyKey='bb-club-role-demo-progress-v1';
export const centres=['Sample Centre','Oak Park Centre','Riverside Centre'];
export const clean=value=>String(value||'').replace(/[^A-Za-z0-9 -]/g,'').trim().slice(0,24);
export const progressKey=id=>id==='legacy'?legacyKey:'bb-pupil-'+id;
export function readDirectory(){
 const saved=JSON.parse(localStorage.getItem(directoryKey)||'null');
 if(saved)return saved;
 const old=JSON.parse(localStorage.getItem('bb-role-demo-family-v1')||'null');
 const db={parents:[],pupils:[]};
 if(old?.registered){
  db.parents.push({id:'legacy',name:'Demo parent'});
  db.pupils.push({id:'legacy',name:'Sample learner',owner:'legacy',centre:old.linked?centres[0]:''});
 }
 localStorage.setItem(directoryKey,JSON.stringify(db));
 return db;
}
export function newCode(db){
 let code;
 do{code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}while([...db.parents,...db.pupils].some(x=>x.id===code));
 return code;
}
export const pupilsFor=(db,role,owner,centre)=>db.pupils.filter(x=>role==='parent'?x.owner===owner:role==='centre'?!!centre&&x.centre===centre:false);
const action=(label,op,cls='pale')=>`<button type="button" class="db-btn ${cls}" data-do="${op}">${label}</button>`;
const input=(text,name,example)=>`<label>${text}<input required maxlength="24" pattern="[A-Za-z0-9 ]{2,24}" name="${name}" placeholder="${example}" autocomplete="off"></label>`;
const options=home=>`<label>Learning centre<select name="centre">${home?'<option value="">Home practice only</option>':''}${centres.map(c=>'<option>'+c+'</option>').join('')}</select></label>`;
export function accountForm(stage,db,parent){
 const adult=stage==='parent',child=stage==='child',who=adult?'Adult':'Child';
 const code=`<label>${who} demo code<input required name="code" pattern="[0-9]{6}" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="6 digits"></label>`;
 const info='Registering at a centre automatically shares past and future maths results, timings and mock scores with its tutors. They can assign practice. Unlinking ends access.';
 const old=db.parents.some(x=>x.id==='legacy');
 let title,fields,submit,extra='';
 if(stage==='register'||stage==='existing'){
  const existing=stage==='existing';
  title='Register a child';
  fields='<div class="parent-options">'+(existing?action('New parent','stage:register')+'<strong>Existing parent</strong>':'<strong>New parent</strong>'+action('Existing parent','stage:existing'))+'</div>'+
   (existing?'<label>Parent code<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 digits" required></label>':input('Parent nickname','parent','e.g. Blue Fox'))+
   input('Child nickname','name','e.g. Sunny')+options(true)+'<p>'+info+'</p>';
  submit=existing?'Register child':'Create parent account and register child';
 }else if(adult||child){
 title=who+' login';submit='Continue';fields=code;
 extra=adult?action('Register a child','stage:register'):'<p>Ask your grown-up for the code on their family dashboard.</p>'+action('Play as guest','guest-play');
 if(old)extra+=action('Open original sample profile','legacy:'+stage);
 }else if(stage==='centre'){
 title='Centre login';fields=options(false);submit='Open centre dashboard';
 }else{
 title=stage==='link'?'Register with a centre':'Add a child';
 fields=(stage==='link'?'':input('Child nickname','name','e.g. Sunny'))+options(stage!=='link')+'<p>'+info+'</p>';submit=stage==='link'?'Register at centre':'Register child';
 if(parent)fields='<p>Parent · '+clean(parent.name)+' · Code <b>'+parent.id+'</b></p>'+fields;
 }
 return `<section class="db-auth"><form id="trial-form" class="db-panel"><small>BEST BRAINS · LOCAL TRIAL</small><h1>${title}</h1><p>Use made-up names only. Accounts and codes work in this browser only.</p>${fields}<div role="alert" id="trial-error"></div><button type="submit" class="db-btn gold">${submit}</button>${extra}${action('Back','stage:back','pale')}</form></section>`;
}
export function roster(db,role,owner,centre,current){
 const parent=role==='parent',list=pupilsFor(db,role,owner,centre);
 const account=db.parents.find(x=>x.id===owner);
 return `<section class="db-roster"><div><b>${parent?clean(account?.name)+' · Parent code '+owner:centre+' · '+list.length+' registered pupil'+(list.length===1?'':'s')}</b>
 ${parent&&current?'<p>'+clean(current.name)+' · Child code <b>'+current.id+'</b></p>':''}</div>
 <div class="db-children">${list.map(x=>action(clean(x.name),'pupil:'+x.id,current?.id===x.id?'gold':'pale')).join('')}${parent?action('+ Add child','stage:add'):''}</div></section>`;
}
