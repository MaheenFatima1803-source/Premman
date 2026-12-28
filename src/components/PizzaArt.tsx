import type { PizzaItem } from '../data/restaurantData';

interface PizzaArtProps {
  item: PizzaItem;
  className?: string;
}

/**
 * Artisanal top-down SVG pizza plates for menu cards so every dish has distinct
 * visual storytelling with charred crusts, melted mozzarella pools, and toppings.
 */
export function PizzaArt({ item, className = 'w-full h-full' }: PizzaArtProps) {
  if (item.toppingKind === 'tiramisu') {
    return (
      <svg viewBox="0 0 240 240" className={className} aria-label={item.name}>
        <defs>
          <radialGradient id={`plate-${item.id}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#3c2618" />
            <stop offset="100%" stopColor="#1b100a" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="108" fill={`url(#plate-${item.id})`} />
        <circle cx="120" cy="120" r="98" fill="none" stroke="#e8a849" strokeOpacity="0.22" strokeWidth="1.5" />
        <rect x="64" y="72" width="112" height="96" rx="10" fill="#efe3cf" />
        <rect x="64" y="96" width="112" height="16" fill="#5b341b" />
        <rect x="64" y="132" width="112" height="16" fill="#5b341b" />
        <rect x="64" y="72" width="112" height="16" rx="6" fill="#462511" />
        <circle cx="88" cy="80" r="2.2" fill="#8b5a34" opacity="0.6" />
        <circle cx="124" cy="79" r="2.8" fill="#8b5a34" opacity="0.55" />
        <circle cx="152" cy="81" r="2" fill="#8b5a34" opacity="0.65" />
        <circle cx="112" cy="116" r="5" fill="#7a4c28" />
        <circle cx="134" cy="118" r="4" fill="#9c6a3e" />
        <path d="M168 58 Q182 46 190 66 Q174 74 168 58 Z" fill="#4f7c55" />
        <path d="M174 62 Q186 58 198 68" stroke="#2d4c32" strokeWidth="1.2" fill="none" />
      </svg>
    );
  }

  if (item.toppingKind === 'garlic') {
    return (
      <svg viewBox="0 0 240 240" className={className} aria-label={item.name}>
        <circle cx="120" cy="120" r="108" fill="#2b1910" />
        <circle cx="120" cy="120" r="95" fill="#3a2216" />
        <circle cx="120" cy="120" r="30" fill="#a8281c" stroke="#f0dfc4" strokeWidth="4" />
        <circle cx="116" cy="114" r="4" fill="#df5545" opacity="0.6" />
        <circle cx="128" cy="124" r="3" fill="#527b4b" />
        {[0, 60, 120, 180, 240, 300].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x = 120 + Math.cos(rad) * 62;
          const y = 120 + Math.sin(rad) * 62;
          return (
            <g key={angle} transform={`translate(${x} ${y}) rotate(${angle + 25})`}>
              <ellipse cx="0" cy="0" rx="22" ry="13" fill="#d9a15a" />
              <path d="M-12 -5 Q0 10 12 -5" stroke="#9e6225" strokeWidth="3" fill="none" strokeLinecap="round" />
              <circle cx="-4" cy="-2" r="2" fill="#4b7b43" />
              <circle cx="6" cy="3" r="1.8" fill="#4b7b43" />
            </g>
          );
        })}
      </svg>
    );
  }

  if (item.toppingKind === 'burrata') {
    return (
      <svg viewBox="0 0 240 240" className={className} aria-label={item.name}>
        <circle cx="120" cy="120" r="108" fill="#26170f" />
        <circle cx="120" cy="120" r="96" fill="#342014" stroke="#d5c09e" strokeOpacity="0.22" strokeWidth="2" />
        <circle cx="72" cy="96" r="16" fill="#c93626" />
        <circle cx="164" cy="90" r="14" fill="#d86c22" />
        <circle cx="80" cy="156" r="15" fill="#e0a43b" />
        <circle cx="168" cy="154" r="17" fill="#b82f22" />
        <circle cx="120" cy="64" r="12" fill="#d86c22" />
        <circle cx="120" cy="120" r="46" fill="#f7f1e6" />
        <path d="M98 106 Q120 94 142 108 Q128 136 102 126 Z" fill="#efe4cf" />
        <path d="M92 126 Q116 142 146 122" stroke="#5b3519" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d="M126 102 Q144 92 152 108 Q138 118 126 102 Z" fill="#467343" />
        <path d="M84 134 Q98 148 110 132 Q96 122 84 134 Z" fill="#467343" />
      </svg>
    );
  }

  const crustPalette = {
    charred: { base: '#d49a5a', rim: '#b47236', char: '#2c180f' },
    golden: { base: '#e2b068', rim: '#c4893e', char: '#5b371b' },
    classic: { base: '#daa360', rim: '#bc7d3a', char: '#3d2112' },
    herb: { base: '#d4a35d', rim: '#b07a34', char: '#3a2614' },
  }[item.crustStyle];

  const isWhite = item.category === 'White Pies';
  const sauceColor =
    item.toppingKind === 'pesto' ? '#497542' : isWhite ? '#f3e7d0' : '#be2f23';

  return (
    <svg viewBox="0 0 240 240" className={className} aria-label={item.name}>
      <defs>
        <radialGradient id={`crust-${item.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor={crustPalette.base} />
          <stop offset="92%" stopColor={crustPalette.rim} />
          <stop offset="100%" stopColor="#854c20" />
        </radialGradient>
        <radialGradient id={`sauce-${item.id}`} cx="45%" cy="42%" r="58%">
          <stop offset="0%" stopColor={sauceColor} />
          <stop offset="100%" stopColor={isWhite ? '#dfcba5' : item.toppingKind === 'pesto' ? '#33572f' : '#8b1e16'} />
        </radialGradient>
      </defs>

      {/* Soft contact shadow on table */}
      <circle cx="122" cy="126" r="106" fill="#090402" opacity="0.45" />

      {/* Outer crust rim */}
      <circle cx="120" cy="120" r="104" fill={`url(#crust-${item.id})`} />

      {/* Signature leopard char blisters around cornicione */}
      {[
        [44, 72, 9, 4, -35],
        [82, 32, 11, 5, -18],
        [146, 28, 12, 4.5, 16],
        [192, 66, 9, 4.5, 42],
        [204, 126, 8, 5, 82],
        [182, 184, 10, 4.5, 130],
        [128, 208, 11, 4.5, 174],
        [68, 198, 9, 4, 210],
        [34, 146, 10, 5, 255],
      ].map(([cx, cy, rx, ry, rot], idx) => (
        <ellipse
          key={idx}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={crustPalette.char}
          opacity={item.crustStyle === 'golden' ? 0.45 : 0.78}
          transform={`rotate(${rot} ${cx} ${cy})`}
        />
      ))}

      {/* Sauce bed */}
      <circle cx="120" cy="120" r="85" fill={`url(#sauce-${item.id})`} />

      {/* Subtle melted mozzarella pools */}
      {[
        [92, 82, 22],
        [152, 86, 20],
        [162, 138, 21],
        [118, 166, 23],
        [74, 134, 20],
        [122, 116, 26],
      ].map(([cx, cy, r], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={r}
          fill={item.toppingKind === 'quattro' ? '#f7dc92' : '#f8f1e2'}
          opacity={item.id === 'napoli-marinara' ? 0.0 : item.toppingKind === 'pesto' ? 0.52 : 0.88}
        />
      ))}

      {/* Toppings by kind */}
      {(item.toppingKind === 'pepperoni' || item.toppingKind === 'diavola') && (
        <g>
          {[
            [92, 74],
            [144, 72],
            [168, 118],
            [146, 162],
            [94, 166],
            [68, 122],
            [120, 114],
            [118, 76],
            [124, 152],
          ].map(([x, y], idx) => (
            <g key={idx}>
              <circle
                cx={x}
                cy={y}
                r="14"
                fill={item.toppingKind === 'diavola' ? '#8c1d18' : '#a8261e'}
                stroke="#58120e"
                strokeWidth="1.5"
              />
              <circle cx={x - 3} cy={y - 3} r="2.2" fill="#df7b65" opacity="0.6" />
              <circle cx={x + 4} cy={y + 2} r="1.8" fill="#df7b65" opacity="0.5" />
            </g>
          ))}
          {item.toppingKind === 'diavola' && (
            <>
              <circle cx="84" cy="100" r="5" fill="#d9381e" stroke="#611008" strokeWidth="1.5" />
              <circle cx="152" cy="142" r="5" fill="#d9381e" stroke="#611008" strokeWidth="1.5" />
              <circle cx="106" cy="140" r="4.5" fill="#d9381e" stroke="#611008" strokeWidth="1.5" />
              <circle cx="136" cy="96" r="5" fill="#d9381e" stroke="#611008" strokeWidth="1.5" />
            </>
          )}
        </g>
      )}

      {item.toppingKind === 'margherita' && (
        <g>
          {[
            [96, 86, -24],
            [154, 96, 35],
            [138, 152, -14],
            [82, 144, 48],
            [120, 118, 12],
          ].map(([x, y, rot], idx) => (
            <g key={idx} transform={`translate(${x} ${y}) rotate(${rot})`}>
              <path d="M-12 0 Q0 -11 14 0 Q0 11 -12 0 Z" fill="#3a7241" />
              <path d="M-9 0 L10 0" stroke="#244a29" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      )}

      {item.toppingKind === 'truffle' && (
        <g>
          {[
            [94, 80, -20],
            [148, 86, 26],
            [158, 136, -34],
            [116, 162, 18],
            [78, 128, 42],
            [122, 116, -8],
          ].map(([x, y, rot], idx) => (
            <g key={idx} transform={`translate(${x} ${y}) rotate(${rot})`}>
              <path d="M-12 0 A12 10 0 0 1 12 0 Z" fill="#826045" />
              <rect x="-4" y="0" width="8" height="9" rx="2" fill="#c4a688" />
            </g>
          ))}
          <circle cx="102" cy="112" r="2" fill="#3e5d33" />
          <circle cx="138" cy="126" r="2" fill="#3e5d33" />
          <circle cx="114" cy="88" r="1.8" fill="#3e5d33" />
        </g>
      )}

      {item.toppingKind === 'prosciutto' && (
        <g>
          {[
            [86, 94, -18],
            [148, 94, 24],
            [122, 154, -8],
          ].map(([x, y, rot], idx) => (
            <path
              key={idx}
              d="M-24 -6 Q-6 -18 16 -4 Q26 8 6 14 Q-12 10 -24 -6 Z"
              fill="#d6786b"
              opacity="0.9"
              transform={`translate(${x} ${y}) rotate(${rot})`}
            />
          ))}
          {[
            [102, 74],
            [144, 136],
            [82, 142],
            [124, 110],
          ].map(([x, y], idx) => (
            <path
              key={idx}
              d={`M${x} ${y} Q${x + 12} ${y - 16} ${x + 22} ${y - 4} Q${x + 8} ${y + 6} ${x} ${y} Z`}
              fill="#3d733f"
            />
          ))}
        </g>
      )}

      {item.toppingKind === 'capricciosa' && (
        <g>
          {[
            [86, 86],
            [156, 134],
            [92, 152],
          ].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="7" fill="#231c18" stroke="#473c35" strokeWidth="1.5" />
          ))}
          {[
            [144, 82],
            [82, 124],
            [128, 158],
          ].map(([x, y], idx) => (
            <path
              key={idx}
              d={`M${x - 11} ${y + 6} Q${x} ${y - 12} ${x + 11} ${y + 6} Z`}
              fill="#b5a66c"
            />
          ))}
          <circle cx="120" cy="116" r="10" fill="#8d6647" />
        </g>
      )}

      {item.toppingKind === 'quattro' && (
        <g>
          {[
            [92, 92],
            [148, 96],
            [116, 146],
            [148, 144],
            [84, 138],
          ].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="10" fill="#e9c874" opacity="0.8" />
          ))}
          <circle cx="104" cy="118" r="2.2" fill="#5e7265" />
          <circle cx="136" cy="112" r="2.5" fill="#5e7265" />
          <circle cx="122" cy="134" r="2" fill="#5e7265" />
        </g>
      )}

      {item.toppingKind === 'pesto' && (
        <g>
          {[
            [94, 84],
            [150, 92],
            [156, 142],
            [102, 158],
            [78, 124],
          ].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="7.5" fill="#f0b637" />
          ))}
          <circle cx="120" cy="118" r="22" fill="#fbf5e9" />
          <circle cx="114" cy="114" r="4" fill="#d9cbb0" opacity="0.5" />
        </g>
      )}

      {/* Subtle oil sheen highlight */}
      <path d="M74 64 Q118 42 162 60" stroke="#fff8e8" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* Crisp slice score hint lines */}
      <g stroke="#24120a" strokeOpacity="0.16" strokeWidth="1">
        <line x1="120" y1="32" x2="120" y2="208" />
        <line x1="32" y1="120" x2="208" y2="120" />
      </g>
    </svg>
  );
}
