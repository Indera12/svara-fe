import {SKIN_PALETTES,HAIR_PALETTES,HAIRSTYLE_PRESETS,FACE_PRESETS,normalizeLayeredAppearance} from './materialMasks';

export const APPEARANCE_STORAGE='svara-customer-appearance-v4';
export function readAppearance(){
 try{return normalizeLayeredAppearance(JSON.parse(localStorage.getItem(APPEARANCE_STORAGE)));}
 catch{return normalizeLayeredAppearance({});}
}
export default function LayeredAppearanceControls({appearance,onChange}){
 const choose=(key,id)=>onChange({...appearance,[key]:id});
 const swatches=(key,label,items)=><fieldset className="fr-appearance-group"><legend>{label}<span>{items.find(p=>p.id===appearance[key])?.name}</span></legend><div className="fr-swatches">{items.map(p=><button type="button" key={p.id} title={p.name} aria-label={p.name+' '+label.toLowerCase()} aria-pressed={appearance[key]===p.id} className={appearance[key]===p.id?'is-selected':''} style={{'--swatch':p.swatch}} onClick={()=>choose(key,p.id)}><span aria-hidden="true">{appearance[key]===p.id?'✓':''}</span></button>)}</div></fieldset>;
 const presets=(key,label,items)=><fieldset className="fr-appearance-group"><legend>{label}</legend><div className="fr-appearance-choices">{items.map(p=><button type="button" key={p.id} aria-pressed={appearance[key]===p.id} className={appearance[key]===p.id?'is-selected':''} onClick={()=>choose(key,p.id)}>{p.name}</button>)}</div></fieldset>;
 return <details className="fr-appearance fr-personalize"><summary><span>Make it yours</span><small>Skin, hair & portrait</small></summary><div className="fr-personalize-body">
  {swatches('skin','Skin tone',SKIN_PALETTES)}
  {swatches('hair','Hair colour',HAIR_PALETTES)}
  {presets('hairstyle','Hairstyle',HAIRSTYLE_PRESETS)}
  {presets('face','Portrait',FACE_PRESETS)}
  <button className="fr-appearance-reset" type="button" onClick={()=>onChange(normalizeLayeredAppearance({}))}>Reset appearance</button>
  <p className="fr-appearance-saved">Saved on this device. Randomize explores your wardrobe.</p>
 </div></details>;
}
