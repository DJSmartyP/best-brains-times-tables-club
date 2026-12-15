const stageLabels={
 lab:['Bulbs lit','The machine is running!'],
 coral:['Reef lanterns lit','The reef is glowing!'],
 orbit:['Power cells charged','The station is back online!'],
 canopy:['Bridge lanterns lit','The treehouse bridge is ready!'],
 crystal:['Crystals lit','The cavern is glowing!'],
 sunset:['Track markers lit','The route is lit!'],
 festival:['Festival lanterns lit','Time for the festival!'],
 cloud:['Cloud labs connected','The sky labs are connected!']
};
export const stageFinish=w=>(stageLabels[w.id]??stageLabels.lab)[1];
export const platform=(w,large='')=>'<span class="toy-platform '+large+'" style="--platform-light:'+w.spark+'" aria-hidden="true"><i></i></span>';
export function worldMeter(w,done,total,isFeedback){
 const title=(stageLabels[w.id]??stageLabels.lab)[0];
 return '<div class="world-meter '+(isFeedback?'is-pulsing':'')+'" data-scene="'+w.id+'" aria-label="'+done+' of '+total+' '+title.toLowerCase()+'"><span class="wire" aria-hidden="true"></span><div class="scene-lights" aria-hidden="true">'+Array.from({length:total},(_,i)=>'<i class="'+(i<done?'is-lit ':'')+(isFeedback&&i===done-1?'just-lit':'')+'"><b></b></i>').join('')+'</div><span>'+done+' / '+total+' · '+title+'</span></div>';
}
export function groupsHint(a,b){
 return '<details class="groups-hint"><summary>See '+a+' groups of '+b+'</summary><div class="count-array" role="img" aria-label="'+a+' equal groups of '+b+' dots">'+Array.from({length:a},()=>'<span aria-hidden="true">'+Array.from({length:b},()=>'<i></i>').join('')+'</span>').join('')+'</div><p>'+a+' groups of '+b+' makes '+(a*b)+'.</p></details>';
}
