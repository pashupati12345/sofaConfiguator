import { useRef, useState, useEffect } from 'react';

/**
 * ConfigOptionField
 *
 * Renders a styled dropdown for configurator options.
 *
 * Supported types:
 *   "image"   — shows a small image thumbnail next to the label
 *   "color"   — shows a colour circle next to the label
 *   "texture" — same as image, used for texture swatches
 *   "fabric"  — NEW: shows a fabric image thumbnail (square crop) in the dropdown
 */
export default function ConfigOptionField({ label, type, options = [], value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close dropdown when user clicks outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value) || null;

  const handleSelect = (optionValue) => {
    onChange?.(optionValue);
    setOpen(false);
  };

  // ─── Render the "badge" shown inside the trigger button ───────────────────
  function renderBadge(option, size = 28) {
    if (!option) return null;

    if ((type === 'fabric' || type === 'texture' || type === 'image') && option.image) {
      return (
        <img
          src={option.image}
          alt={option.label}
          style={{
            width: size,
            height: size,
            borderRadius: type === 'fabric' ? 4 : '50%',
            objectFit: 'cover',
            flexShrink: 0,
            border: '1px solid rgba(255,255,255,0.15)',
          }}
        />
      );
    }

    if (type === 'color' && option.color) {
      return (
        <span
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: option.color,
            display: 'inline-block',
            flexShrink: 0,
            border: '1px solid rgba(255,255,255,0.25)',
          }}
        />
      );
    }

    return null;
  }

  // ─── Render each row inside the open dropdown ─────────────────────────────
  function renderOptionRow(option) {
    const isActive = option.value === value;
    const hasPrice = option.price != null && option.price !== 0;

    return (
      <button
        key={option.value}
        onClick={() => handleSelect(option.value)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          width: '100%',
          padding: '7px 10px',
          background: isActive ? 'rgba(126,184,247,0.18)' : 'transparent',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          color: isActive ? '#7eb8f7' : 'rgba(255,255,255,0.85)',
          fontSize: 13,
          textAlign: 'left',
          transition: 'background 0.12s',
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = 'transparent';
        }}
      >
        {/* Thumbnail / swatch */}
        {type === 'fabric' && option.image && (
          <img
            src={option.image}
            alt={option.label}
            style={{
              width: 40,
              height: 40,
              borderRadius: 5,
              objectFit: 'cover',
              border: isActive
                ? '1.5px solid #7eb8f7'
                : '1px solid rgba(255,255,255,0.15)',
              flexShrink: 0,
            }}
          />
        )}

        {(type === 'image' || type === 'texture') && option.image && (
          <img
            src={option.image}
            alt={option.label}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              objectFit: 'cover',
              border: isActive
                ? '1.5px solid #7eb8f7'
                : '1px solid rgba(255,255,255,0.15)',
              flexShrink: 0,
            }}
          />
        )}

        {type === 'color' && option.color && (
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: option.color,
              display: 'inline-block',
              flexShrink: 0,
              border: isActive
                ? '1.5px solid #7eb8f7'
                : '1px solid rgba(255,255,255,0.25)',
            }}
          />
        )}

        {/* Label */}
        <span style={{ flex: 1 }}>{option.label}</span>

        {/* Price badge */}
        {hasPrice && (
          <span
            style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.45)',
              whiteSpace: 'nowrap',
            }}
          >
            +{option.price}
          </span>
        )}

        {/* Active checkmark */}
        {isActive && (
          <span style={{ color: '#7eb8f7', fontSize: 14, marginLeft: 2 }}>✓</span>
        )}
      </button>
    );
  }

  return (
    <div
      ref={ref}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 4 }}
    >
      {/* Field label */}
      <label
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.55)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {label}
      </label>

      {/* Trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '7px 10px',
          background: 'rgba(255,255,255,0.06)',
          border: open
            ? '1.5px solid #7eb8f7'
            : '1.5px solid rgba(255,255,255,0.12)',
          borderRadius: 8,
          cursor: 'pointer',
          color: 'rgba(255,255,255,0.9)',
          fontSize: 13,
          width: '100%',
          textAlign: 'left',
          transition: 'border-color 0.15s',
        }}
      >
        {renderBadge(selectedOption, 24)}
        <span style={{ flex: 1 }}>{selectedOption?.label || '— Select —'}</span>
        <span
          style={{
            fontSize: 10,
            color: 'rgba(255,255,255,0.4)',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.15s',
          }}
        >
          ▼
        </span>
      </button>

      {/* Dropdown list */}
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 9999,
            background: '#1a2744',
            border: '1.5px solid rgba(126,184,247,0.25)',
            borderRadius: 10,
            padding: '6px',
            maxHeight: 260,
            overflowY: 'auto',
            boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
          }}
        >
          {options.map(renderOptionRow)}
        </div>
      )}
    </div>
  );
}
