import {inventory} from './avatar.mjs';
import {worlds} from './worlds.mjs';
import {toyPalette} from './toy-avatar.mjs?v=12';

const priority={wear:0,shoes:1,look:2,brain:3};
const gear=inventory.filter(x=>x.at>0).sort((a,b)=>a.at-b.at||priority[a.slot]-priority[b.slot]);
// Keep the old catalogue only to refund Bolts spent on retired characters.
const legacy=gear.slice();
[3,7,13,20,29,39,48].forEach((rank,i)=>legacy.splice(rank-1,0,{...worlds[i+1],slot:'world'}));

const colours=toyPalette.filter(c=>c.id!=='plain');
const spots=new Map();
[1,5,10,16,22,29,36,44,52].forEach((order,i)=>spots.set(order,{...colours[i],slot:'colour',at:1}));
[4,9,15,23,32,41,50].forEach((order,i)=>spots.set(order,{...worlds[i+1],slot:'world'}));
const market=gear.filter(x=>x.slot!=='brain');
export const rewardKey=(slot,id)=>slot+':'+id;
export const rewardPrice=order=>{
 const i=order-1;
 return 1+Math.floor(i*.24+i*i*.006);
};
export const rewards=Array.from({length:market.length+spots.size},(_,i)=>{
 const order=i+1,r=spots.get(order)||market.shift();
 return {...r,order,price:rewardPrice(order),key:rewardKey(r.slot,r.id)};
});
export const owned=(s,item)=>!item.at||(s.ownedRewards??[]).includes(rewardKey(item.slot,item.id));
export const rewardTrack=slot=>slot==='colour'?'colour':'gear';
export const offer=(s,track)=>rewards.find(r=>(!track||rewardTrack(r.slot)===track)&&!owned(s,r));
export function migrateRewards(s){
 if(!Array.isArray(s.ownedRewards)){
  s.ownedRewards=[];
  for(const [slot,id] of [...Object.entries(s.profile),['world',s.world]]){
   if(legacy.some(r=>r.slot===slot&&r.id===id))s.ownedRewards.push(rewardKey(slot,id));
  }
 }
 if(s.buddyRewardsVersion!==1){
  const previous=new Set(s.ownedRewards);
  const refund=legacy.reduce((sum,r,i)=>sum+(r.slot==='brain'&&previous.has(rewardKey(r.slot,r.id))?Math.ceil(1.068**i):0),0);
  const equippedColour=rewards.find(r=>r.slot==='colour'&&r.id===s.profile.colour);
  if(equippedColour)previous.add(equippedColour.key);
  s.ownedRewards=[...previous].filter(key=>!key.startsWith('brain:'));
  if(refund)s.bolts=(Number.isFinite(s.bolts)?s.bolts:0)+refund;
  s.buddyRewardsVersion=1;
 }
 s.profile.brain='pip';
 if(s.profile.colour!=='plain'&&!s.ownedRewards.includes(rewardKey('colour',s.profile.colour)))s.profile.colour='plain';
}
export function buy(s,slot,id){
 const next=offer(s,rewardTrack(slot));
 if(!next||next.slot!==slot||next.id!==id||!Number.isFinite(s.bolts)||s.bolts<next.price)return false;
 s.bolts-=next.price;s.ownedRewards.push(next.key);return true;
}
export const costLabel=n=>n+' '+(n===1?'Bolt':'Bolts');
export const rewardEntry=(slot,id)=>rewards.find(x=>x.slot===slot&&x.id===id);
