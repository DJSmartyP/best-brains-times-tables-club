import {inventory} from './avatar.mjs';
import {worlds} from './worlds.mjs';
const priority={wear:0,shoes:1,look:2,brain:3};
const market=inventory.filter(x=>x.at>0).sort((a,b)=>a.at-b.at||priority[a.slot]-priority[b.slot]);
[3,7,13,20,29,39,48].forEach((rank,i)=>market.splice(rank-1,0,{...worlds[i+1],slot:'world'}));
export const rewardKey=(slot,id)=>slot+':'+id;
export const rewards=market.map((r,i)=>({...r,order:i+1,price:Math.ceil(1.068**i),key:rewardKey(r.slot,r.id)}));
export const owned=(s,item)=>!item.at||(s.ownedRewards??[]).includes(rewardKey(item.slot,item.id));
export const offer=s=>rewards.find(r=>!owned(s,r));
export function migrateRewards(s){
 if(Array.isArray(s.ownedRewards))return;
 s.ownedRewards=[];
 for(const [slot,id] of [...Object.entries(s.profile),['world',s.world]])if(rewards.some(r=>r.slot===slot&&r.id===id))s.ownedRewards.push(rewardKey(slot,id));
}
export function buy(s,slot,id){
 const next=offer(s);
 if(!next||next.slot!==slot||next.id!==id||!Number.isFinite(s.bolts)||s.bolts<next.price)return false;
 s.bolts-=next.price;s.ownedRewards.push(next.key);return true;
}
export const costLabel=n=>n+' '+(n===1?'Bolt':'Bolts');
export const rewardEntry=(slot,id)=>rewards.find(x=>x.slot===slot&&x.id===id);
