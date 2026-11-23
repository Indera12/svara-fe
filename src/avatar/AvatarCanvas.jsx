import ModularCharacter from './ModularCharacter.jsx';
import { normalizeLook } from './wardrobe.js';
export default function AvatarCanvas({ look, appearance = {}, active = 'dress', label = 'Your styled Svara avatar', style, onReady, onError }) {
  return <div className="svara-avatar-canvas" role="img" aria-label={label} style={style}><ModularCharacter look={normalizeLook(look)} appearance={appearance} active={active} onReady={onReady} onError={onError}/></div>;
}
