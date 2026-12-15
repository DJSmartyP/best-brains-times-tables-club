import {art as legacyArt, items} from './avatar.mjs';

export const toyPalette = Object.freeze([
  {id:'plain',name:'Unpainted',hex:'#e9e4da'},
  {id:'rose',name:'Rose',hex:'#fa8ba8'},
  {id:'tangerine',name:'Tangerine',hex:'#ffaf69'},
  {id:'sunshine',name:'Sunshine',hex:'#f8d45e'},
  {id:'lime',name:'Lime',hex:'#b6e465'},
  {id:'mint',name:'Mint',hex:'#68ddb0'},
  {id:'sky',name:'Sky',hex:'#73cbfc'},
  {id:'ocean',name:'Ocean',hex:'#689bef'},
  {id:'lilac',name:'Lilac',hex:'#b6a3fd'},
  {id:'berry',name:'Berry',hex:'#dd78ce'}
].map(Object.freeze));

const paletteById = new Map(toyPalette.map(p => [p.id,p]));
const choices = Object.fromEntries(Object.entries(items).map(([slot,entries]) => [slot,new Set(entries.map(([id]) => id))]));
const asset = f => './art/toys/avatar-'+f+'.webp';
const lookInk = Object.fromEntries(items.look.filter(([id]) => id !== 'plain').map(([id,,,colour]) => [id,colour || '#b6a3fd']));
const lookStyle = Object.freeze({berry:'swirl',aqua:'swirl',dusk:'fade',glow:'orbit',peach:'fade',marine:'swirl',candy:'stripe',glacier:'glint',citron:'glint',aurora:'fade',cosmos:'speckle',confetti:'speckle'});
export const validToyColour = id => paletteById.has(id);
export const toyColour = p => paletteById.get(typeof p === 'string' ? p : p?.colour) || toyPalette[0];

export function toyLayers(p = {}, alone = '') {
  p ||= {};
  const brain = choices.brain.has(p.brain) ? p.brain : 'pip';
  const wear = choices.wear.has(p.wear) ? p.wear : 'plain';
  const shoes = choices.shoes.has(p.shoes) && p.shoes !== 'plain' ? p.shoes : 'default';
  const look = choices.look.has(p.look) ? p.look : 'plain';
  return {
    body:alone ? '' : asset(brain+'-body'),
    folds:alone ? '' : './art/toys/brain-folds-v1.svg',
    face:alone ? '' : asset('face'),
    shoes:alone === 'wear' ? '' : asset('shoe-'+shoes),
    wear:wear !== 'plain' && alone !== 'shoes' ? asset('wear-'+wear) : '',
    colour:toyColour(p),
    look,
    ink:lookInk[look] || '',
    effect:lookStyle[look] || ''
  };
}

export function toyArt(p = {}, alone = '') {
  p ||= {};
  alone = alone === 'wear' || alone === 'shoes' ? alone : '';
  if(p.brain && !choices.brain.has(p.brain)) return legacyArt(p,alone);
  const {body,folds,face,shoes,wear,colour,effect,ink} = toyLayers(p,alone);
  const img = (src,type) => src ? '<img class="toy-layer toy-'+type+'" src="'+src+'" alt="" decoding="async" width="360" height="420" draggable="false">' : '';
  return '<span class="toy-avatar'+(alone?' toy-alone toy-alone-'+alone:'')+'" aria-hidden="true"'+(body?' style="--toy-mask:url(\''+body+'\');--toy-paint:'+colour.hex+(ink?';--toy-finish:'+ink:'')+'"':'')+'>'+
    img(body,'body')+
    (body && colour.id !== 'plain'?'<span class="toy-layer toy-tint"></span>':'')+
    (body && effect?'<span class="toy-layer toy-finish toy-finish-'+effect+'"></span>':'')+
    img(folds,'folds')+img(face,'face')+img(shoes,'shoes')+img(wear,'wear')+'</span>';
}

// Flatten the same artwork for portable report images, without flattening the
// live wardrobe or including animation in the printed version.
const decoded = new Map();
function decode(src) {
  if (!src) return Promise.resolve(null);
  if (!decoded.has(src)) {
    const promise = new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Avatar image unavailable'));
      image.src = new URL(src, import.meta.url).href;
    });
    decoded.set(src,promise);
    promise.catch(() => decoded.delete(src));
  }
  return decoded.get(src);
}
export async function toyImageUrl(p) {
  if(typeof document === 'undefined' || typeof Image === 'undefined') return null;
  try {
    const {body,folds,face,shoes,wear,colour,ink,effect} = toyLayers(p);
    const layers = await Promise.all([body,folds,face,shoes,wear].map(decode));
    const canvas = document.createElement('canvas');
    const w = canvas.width = 360, h = canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if(!ctx) return null;
    ctx.drawImage(layers[0],0,0,w,h);
    if(colour.id !== 'plain'){
      const rgb = colour.hex.slice(1).match(/../g).map(c => Number.parseInt(c,16)/255);
      const pixels = ctx.getImageData(0,0,w,h), a = pixels.data;
      for(let i=0;i<a.length;i+=4){
        const strength = .84 * a[i+3] / 255;
        for(let channel=0;channel<3;channel++) a[i+channel] *= 1-strength+strength*rgb[channel];
      }
      ctx.putImageData(pixels,0,0);
    }
    if(ink && effect){
      const rgb = ink.slice(1).match(/../g).map(c => Number.parseInt(c,16));
      const pixels = ctx.getImageData(0,0,w,h), a = pixels.data;
      const clamp = v => Math.min(1,Math.max(0,v));
      const band = (v,p,s) => clamp(1-Math.abs(v-p)/s);
      for(let i=0;i<a.length;i+=4){
        if(!a[i+3]) continue;
        const x = (i/4%w)/w, y = Math.floor(i/4/w)/h;
        const d = (x+y)*.5;
        let pattern;
        switch(effect){
          case 'stripe': pattern = band((d*4.3)%1,.55,.20); break;
          case 'swirl': pattern = band((Math.hypot((x-.18)*1.2,y-.2)*4.25)%1,.82,.18); break;
          case 'fade': pattern = band(d,.66,.37); break;
          case 'orbit': pattern = band(Math.hypot(x-.51,y-.52)/.7,.52,.13); break;
          case 'glint': pattern = Math.max(band(d,.42,.08),band(d,.54,.05)*.75); break;
          case 'speckle': pattern = Math.max(band(Math.hypot((x/.24)%1-.32,(y/.17)%1-.37),0,.13),band(Math.hypot((x/.17)%1-.25,(y/.23)%1-.71),0,.10)); break;
          default: pattern = 0;
        }
        const strength = pattern * .32 * a[i+3] / 255;
        for(let channel=0;channel<3;channel++) a[i+channel] += (255-a[i+channel])*rgb[channel]*strength/255;
      }
      ctx.putImageData(pixels,0,0);
    }
    if(layers[1]){
      const relief = document.createElement('canvas');
      relief.width = w; relief.height = h;
      const shade = relief.getContext('2d');
      shade.drawImage(layers[1],0,0,w,h);
      shade.globalCompositeOperation = 'destination-in';
      shade.drawImage(layers[0],0,0,w,h);
      ctx.drawImage(relief,0,0);
    }
    for(const layer of layers.slice(2)) if(layer) ctx.drawImage(layer,0,0,w,h);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}
