// The fixed layer where lib/fx.ts throws its confetti, cards, clams and notes. Placed once, by App.
import { setFxLayer } from '../lib/fx.ts';

export function FxLayer() {
  return <div ref={setFxLayer} className="fx-layer" aria-hidden="true" />;
}
