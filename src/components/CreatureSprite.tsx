import React from 'react';
import { SPECIES } from '../data/species';

interface CreatureSpriteProps {
  speciesId: string;
  size?: number;
  facing?: 'left' | 'right';
  anim?: 'idle' | 'lunge' | 'hit';
  fainted?: boolean;
  className?: string;
}

export const CreatureSprite: React.FC<CreatureSpriteProps> = ({
  speciesId,
  size = 96,
  facing = 'left',
  anim = 'idle',
  fainted = false,
  className = '',
}) => {
  const sp = SPECIES[speciesId] || SPECIES.chikorita;
  const { primary, secondary, accent, eye } = sp.palette;

  const animClass = fainted
    ? 'opacity-30 grayscale translate-y-2'
    : anim === 'hit'
      ? 'animate-hit-shake'
      : anim === 'lunge'
        ? facing === 'right'
          ? 'animate-lunge-right'
          : 'animate-lunge-left'
        : 'animate-sprite-bob';

  const flipStyle = facing === 'right' ? 'scaleX(-1)' : undefined;

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${animClass} ${className}`}
      style={{ width: size, height: size }}
      aria-label={sp.name}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        style={{ transform: flipStyle }}
        shapeRendering="crispEdges"
      >
        {sp.silhouette === 'quadruped' && (
          <g>
            {/* Shadow */}
            <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(0,0,0,0.28)" />
            {/* Leaf / crest */}
            <path d="M24 12 L34 6 L38 14 L28 18 Z" fill={accent} stroke="#0F172A" strokeWidth="2" />
            {/* Body */}
            <rect x="20" y="26" width="26" height="18" rx="7" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Neck ring / markings */}
            <rect x="20" y="28" width="10" height="5" rx="2" fill={secondary} />
            {/* Head */}
            <rect x="14" y="16" width="18" height="16" rx="6" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Legs */}
            <rect x="21" y="42" width="6" height="11" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <rect x="37" y="42" width="6" height="11" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Tail */}
            <path d="M46 30 L54 24 L52 34 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            {/* Eye */}
            <rect x="18" y="21" width="4" height="4" rx="1" fill={eye} />
            <rect x="19" y="22" width="1.5" height="1.5" fill="#FFFFFF" />
          </g>
        )}

        {sp.silhouette === 'flame' && (
          <g>
            <ellipse cx="32" cy="56" rx="17" ry="4" fill="rgba(0,0,0,0.28)" />
            {/* Back flames */}
            <path d="M36 10 L44 18 L52 12 L48 26 L56 26 L44 34 Z" fill={accent} stroke="#0F172A" strokeWidth="2" />
            {/* Dark back */}
            <path d="M22 20 Q38 18 46 32 L44 44 L22 44 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            {/* Belly & snout */}
            <rect x="14" y="24" width="22" height="20" rx="8" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Feet */}
            <rect x="18" y="42" width="7" height="10" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <rect x="34" y="42" width="7" height="10" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Eye */}
            <rect x="19" y="29" width="4" height="3" fill={eye} />
          </g>
        )}

        {sp.silhouette === 'croc' && (
          <g>
            <ellipse cx="32" cy="56" rx="18" ry="4" fill="rgba(0,0,0,0.28)" />
            {/* Dorsal spikes */}
            <polygon points="36,16 42,10 42,20" fill={secondary} stroke="#0F172A" strokeWidth="1.5" />
            <polygon points="40,26 48,22 44,32" fill={secondary} stroke="#0F172A" strokeWidth="1.5" />
            {/* Body */}
            <rect x="20" y="24" width="22" height="22" rx="6" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Belly chevron */}
            <rect x="21" y="31" width="12" height="11" rx="3" fill={accent} />
            {/* Jaw/Head */}
            <rect x="10" y="14" width="26" height="14" rx="4" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Teeth */}
            <polygon points="14,28 16,32 18,28" fill="#FFFFFF" />
            <polygon points="20,28 22,32 24,28" fill="#FFFFFF" />
            {/* Legs */}
            <rect x="20" y="44" width="7" height="9" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <rect x="35" y="44" width="7" height="9" rx="2" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Eye */}
            <rect x="24" y="17" width="4" height="4" rx="1" fill={eye} />
            <rect x="25" y="18" width="1.5" height="1.5" fill="#FFFFFF" />
          </g>
        )}

        {sp.silhouette === 'bird' && (
          <g>
            <ellipse cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,0.25)" />
            {/* Wing */}
            <path d="M30 24 L52 16 L46 38 L28 38 Z" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Body */}
            <ellipse cx="28" cy="34" rx="12" ry="13" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            {/* Head crest */}
            <path d="M22 14 L32 8 L30 20 Z" fill={accent} stroke="#0F172A" strokeWidth="2" />
            <circle cx="24" cy="21" r="8" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Beak */}
            <polygon points="10,22 18,19 18,25" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.5" />
            {/* Talons */}
            <line x1="25" y1="47" x2="23" y2="53" stroke="#F59E0B" strokeWidth="2.5" />
            <line x1="31" y1="47" x2="33" y2="53" stroke="#F59E0B" strokeWidth="2.5" />
            {/* Eye */}
            <circle cx="22" cy="20" r="2.2" fill={eye} />
          </g>
        )}

        {sp.silhouette === 'bug' && (
          <g>
            <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,0.25)" />
            {/* Wings / Scythes */}
            <path d="M34 14 L52 10 L46 28 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            <path d="M12 28 L20 22 L22 32 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            {/* Thorax & Abdomen */}
            <ellipse cx="34" cy="36" rx="12" ry="11" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <circle cx="24" cy="24" r="9" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Stripes */}
            <rect x="30" y="33" width="12" height="3" fill={accent} />
            {/* Legs */}
            <line x1="26" y1="46" x2="22" y2="53" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="38" y1="46" x2="42" y2="53" stroke="#0F172A" strokeWidth="2.5" />
            {/* Eye */}
            <circle cx="20" cy="23" r="2.5" fill={eye} />
          </g>
        )}

        {sp.silhouette === 'horned' && (
          <g>
            <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,0.25)" />
            {/* Massive Horn */}
            <path d="M18 22 L10 8 L18 12 L24 6 L24 20 Z" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Carapace */}
            <rect x="20" y="20" width="24" height="26" rx="9" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <rect x="30" y="22" width="12" height="20" rx="5" fill={secondary} />
            {/* Legs */}
            <rect x="20" y="45" width="6" height="9" rx="2" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            <rect x="36" y="45" width="6" height="9" rx="2" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            {/* Eye */}
            <circle cx="24" cy="27" r="2.5" fill={accent} />
          </g>
        )}

        {sp.silhouette === 'rock' && (
          <g>
            <ellipse cx="32" cy="54" rx="18" ry="4" fill="rgba(0,0,0,0.28)" />
            {/* Arms */}
            <path d="M10 30 L20 26 L20 34 L10 38 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            <path d="M54 30 L44 26 L44 34 L54 38 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            {/* Boulder body */}
            <polygon
              points="20,18 44,18 50,32 42,46 22,46 14,32"
              fill={primary}
              stroke="#0F172A"
              strokeWidth="2"
            />
            <polygon points="24,22 36,22 32,30" fill={accent} opacity="0.6" />
            {/* Fierce Eyes */}
            <line x1="22" y1="28" x2="29" y2="30" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="42" y1="28" x2="35" y2="30" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="24" y="31" width="3" height="3" fill={eye} />
            <rect x="37" y="31" width="3" height="3" fill={eye} />
          </g>
        )}

        {sp.silhouette === 'ghost' && (
          <g>
            <ellipse cx="32" cy="56" rx="14" ry="3" fill="rgba(0,0,0,0.22)" />
            {/* Aura */}
            <circle cx="32" cy="30" r="18" fill={secondary} opacity="0.35" />
            {/* Spikes */}
            <polygon points="16,22 10,14 22,16" fill={primary} stroke="#0F172A" strokeWidth="1.5" />
            <polygon points="48,22 54,14 42,16" fill={primary} stroke="#0F172A" strokeWidth="1.5" />
            {/* Core */}
            <path
              d="M16 30 Q16 14 32 14 Q48 14 48 30 L44 46 L38 40 L32 48 L26 40 L20 46 Z"
              fill={primary}
              stroke="#0F172A"
              strokeWidth="2"
            />
            {/* Eyes */}
            <polygon points="21,24 29,28 21,31" fill={eye} />
            <polygon points="43,24 35,28 43,31" fill={eye} />
            {/* Grin */}
            <path d="M24 36 Q32 41 40 36" stroke={accent} strokeWidth="2.5" fill="none" />
          </g>
        )}

        {sp.silhouette === 'bat' && (
          <g>
            <path d="M6 22 L22 26 L18 40 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            <path d="M58 22 L42 26 L46 40 Z" fill={secondary} stroke="#0F172A" strokeWidth="2" />
            <ellipse cx="32" cy="34" rx="10" ry="13" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <polygon points="24,22 22,10 30,20" fill={primary} stroke="#0F172A" strokeWidth="2" />
            <polygon points="40,22 42,10 34,20" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Mouth */}
            <path d="M27 36 Q32 41 37 36" fill="#0F172A" />
            <polygon points="28,36 29.5,39 31,36" fill="#FFFFFF" />
            <polygon points="33,36 34.5,39 36,36" fill="#FFFFFF" />
          </g>
        )}

        {sp.silhouette === 'round' && (
          <g>
            <ellipse cx="32" cy="56" rx="14" ry="3.5" fill="rgba(0,0,0,0.25)" />
            {/* Gills */}
            <path d="M12 24 L6 20 M12 26 L6 28 M52 24 L58 20 M52 26 L58 28" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="32" cy="36" rx="14" ry="15" fill={primary} stroke="#0F172A" strokeWidth="2" />
            {/* Belly bars */}
            <path d="M26 36 Q32 39 38 36" stroke={accent} strokeWidth="2.5" fill="none" />
            <path d="M27 42 Q32 45 37 42" stroke={accent} strokeWidth="2.5" fill="none" />
            {/* Eyes */}
            <circle cx="24" cy="26" r="2.2" fill={eye} />
            <circle cx="38" cy="26" r="2.2" fill={eye} />
            <path d="M28 29 Q32 32 36 29" stroke="#0F172A" strokeWidth="2" fill="none" />
          </g>
        )}
      </svg>
    </div>
  );
};
