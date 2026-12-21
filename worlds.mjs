export const worlds=[
 {id:'lab',name:'Maths Studio',quest:'Practise multiplication',description:'Build confidence with each multiplication fact.',at:0,icon:'⚡',tone:'#0c4c87',spark:'#ffd450'},
 {id:'coral',name:'Coral Cove',quest:'Light up the reef',description:'Take a dive and light a trail through the reef.',at:2,icon:'✿',tone:'#076878',spark:'#80f1e1'},
 {id:'orbit',name:'Orbit Station',quest:'Recharge the station',description:'Get the little lunar outpost back online.',at:4,icon:'✦',tone:'#37337d',spark:'#d8acff'},
 {id:'canopy',name:'Canopy Camp',quest:'Cross the canopy',description:'Follow the lanterns through the treehouse bridges.',at:7,icon:'❋',tone:'#215e37',spark:'#ffe58d'},
 {id:'crystal',name:'Crystal Cavern',quest:'Wake the crystals',description:'Power a string of bright crystals beneath the mountain.',at:11,icon:'◆',tone:'#075b73',spark:'#90ffe7'},
 {id:'sunset',name:'Sunset Speedway',quest:'Light the route',description:'Switch on the markers around the canyon track.',at:15,icon:'◎',tone:'#893e43',spark:'#ffd19b'},
 {id:'festival',name:'Festival Square',quest:'Light the lanterns',description:'Light up the square before the celebrations begin.',at:21,icon:'✾',tone:'#7b2860',spark:'#ffe29c'},
 {id:'cloud',name:'Cloud Workshop',quest:'Connect the sky labs',description:'Join the floating workshops with a trail of sparks.',at:27,icon:'✺',tone:'#2f407f',spark:'#92f7ef'}
];
export function getWorld(id){return worlds.find(w=>w.id===id)||worlds[0]}
export function canEquipWorld(w,state){return w.at<=state.bolts}

export function worldTexture(id){
 const i=Math.max(0,worlds.findIndex(w=>w.id===id));
 return {sprite:i>=4?'art/worlds-expansion.png':'art/worlds.png',tile:i%4};
}
