import type { FrictionMode } from './config';
import {
  VECTOR_COLORS,
  VECTOR_LABELS,
  layersForMode,
  type ForceLayer,
  type ForceVisibility,
} from './vectors';

interface VectorToggleBarProps {
  mode: FrictionMode;
  visibility: ForceVisibility;
  onToggle: (layer: ForceLayer) => void;
}

export function VectorToggleBar({ mode, visibility, onToggle }: VectorToggleBarProps) {
  const layers = layersForMode(mode);

  return (
    <div className="vector-bar" role="group" aria-label="Vector layers shown in the diagram">
      <span className="vector-bar__label">Vector layers</span>
      <div className="vector-bar__chips">
        {layers.map((layer) => {
          const visible = visibility[layer];
          const label = VECTOR_LABELS[layer];
          return (
            <button
              key={layer}
              type="button"
              className={`vector-chip${visible ? ' is-on' : ''}`}
              aria-pressed={visible}
              title={`Show or hide the ${label.toLowerCase()}`}
              onClick={() => onToggle(layer)}
            >
              <i style={{ background: VECTOR_COLORS[layer] }} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      <span className="vector-bar__hint">Force arrows share one scale</span>
    </div>
  );
}
