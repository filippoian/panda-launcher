import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Pattern, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { ThemeId } from './theme';

const W = 1024;
const H = 600;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Pseudo-casuale ma sempre uguale, così lo sfondo non cambia a ogni disegno. */
const noise = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function Racing({ accent }: { accent: string }) {
  return (
    <>
      <Defs>
        <Pattern id="carbon" width="16" height="16" patternUnits="userSpaceOnUse">
          <Rect width="16" height="16" fill="#0c0c0e" />
          <Rect width="8" height="8" fill="#1b1b1f" />
          <Rect x="8" y="8" width="8" height="8" fill="#1b1b1f" />
          <Rect width="8" height="2" fill="#29292e" />
          <Rect x="8" y="8" width="8" height="2" fill="#29292e" />
        </Pattern>
      </Defs>
      <Rect width={W} height={H} fill="url(#carbon)" />
      <Polygon points="640,0 800,0 500,600 340,600" fill={accent} />
      <Polygon points="820,0 846,0 546,600 520,600" fill="#ffffff" />
      <Polygon points="866,0 876,0 576,600 566,600" fill={accent} />
      <G>
        {range(5).flatMap((r) => range(14).map((c) => (r + c) % 2 === 0 && (
          <Rect key={`${r}-${c}`} x={W - 28 * (c + 1)} y={H - 28 * (r + 1)} width="28" height="28" fill="#ffffff" opacity={0.85 - c * 0.06} />
        )))}
      </G>
    </>
  );
}

function Neon({ accent }: { accent: string }) {
  const horizon = 400;
  return (
    <>
      <Defs>
        <LinearGradient id="neonSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0d0420" /><Stop offset="1" stopColor="#641657" />
        </LinearGradient>
        <LinearGradient id="neonSun" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffd34d" /><Stop offset="1" stopColor={accent} />
        </LinearGradient>
      </Defs>
      <Rect width={W} height={horizon} fill="url(#neonSky)" />
      {range(50).map((i) => <Circle key={i} cx={noise(i) * W} cy={noise(i + 60) * 230} r={0.8 + noise(i + 9) * 1.4} fill="#ffffff" opacity="0.7" />)}
      <Circle cx="530" cy="290" r="165" fill="url(#neonSun)" />
      {range(6).map((i) => <Rect key={i} x="350" y={286 + i * 21} width="360" height={4 + i * 2} fill="#4a1150" />)}
      {range(27).map((i) => {
        const h = 30 + noise(i + 3) * 110;
        return <Rect key={i} x={i * 39 - 6} y={horizon - h} width="40" height={h} fill="#14062a" />;
      })}
      {range(90).map((i) => (
        <Rect key={i} x={noise(i + 200) * W} y={horizon - 8 - noise(i + 300) * 36} width="4" height="5" fill={i % 3 ? '#35e6ff' : '#ffd34d'} opacity="0.8" />
      ))}
      <Rect y={horizon} width={W} height={H - horizon} fill="#12041f" />
      {range(25).map((i) => <Line key={i} x1={512 + (i - 12) * 46} y1={horizon} x2={512 + (i - 12) * 210} y2={H} stroke={accent} strokeWidth="1.6" opacity="0.75" />)}
      {range(9).map((i) => { const y = horizon + 200 * (i / 9) ** 2; return <Line key={i} x1="0" x2={W} y1={y} y2={y} stroke={i ? accent : '#35e6ff'} strokeWidth={i ? 1.6 : 3} />; })}
    </>
  );
}

function Abisso({ accent }: { accent: string }) {
  return (
    <>
      <Defs>
        <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0a5566" /><Stop offset="0.45" stopColor="#03222f" /><Stop offset="1" stopColor="#01080d" />
        </LinearGradient>
        <LinearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#b8fff7" stopOpacity="0.3" /><Stop offset="1" stopColor="#b8fff7" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect width={W} height={H} fill="url(#sea)" />
      {[[60, 90, 0], [230, 60, 60], [400, 120, 110], [610, 70, 190], [790, 110, 240]].map(([x, w, lean], i) => (
        <Polygon key={i} points={`${x},0 ${x + w},0 ${x + w * 2 + lean},440 ${x - w + lean},440`} fill="url(#ray)" />
      ))}
      {range(7).map((i) => <Circle key={i} cx="512" cy="330" r={50 + i * 62} fill="none" stroke={accent} strokeWidth={i === 2 ? 3 : 1.2} opacity={0.62 - i * 0.075} />)}
      <Path d="M512 330 L512 144 A186 186 0 0 1 643 198 Z" fill={accent} opacity="0.2" />
      <Circle cx="580" cy="236" r="7" fill={accent} />
      {range(34).map((i) => <Circle key={i} cx={noise(i + 5) * W} cy={90 + noise(i + 70) * 430} r={1.5 + noise(i + 31) * 6} fill="none" stroke="#c9fff9" strokeWidth="1.2" opacity="0.4" />)}
      <Path d="M0 520 C120 470 200 540 330 505 S560 470 690 520 S900 480 1024 500 V600 H0 Z" fill="#021821" />
      <Path d="M0 560 C160 520 260 580 420 548 S720 530 840 565 S980 540 1024 550 V600 H0 Z" fill="#010b11" />
    </>
  );
}

function Aurora({ accent }: { accent: string }) {
  const ribbon = (id: string, color: string) => (
    <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={color} stopOpacity="0" /><Stop offset="0.75" stopColor={color} stopOpacity="0.62" /><Stop offset="1" stopColor={color} stopOpacity="0" />
    </LinearGradient>
  );
  return (
    <>
      <Defs>
        <LinearGradient id="polar" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#040a1c" /><Stop offset="0.75" stopColor="#0d3b4c" /><Stop offset="1" stopColor="#08202c" />
        </LinearGradient>
        {ribbon('ribbonA', accent)}{ribbon('ribbonB', '#36c5e0')}{ribbon('ribbonC', '#a86bff')}
      </Defs>
      <Rect width={W} height={H} fill="url(#polar)" />
      {range(90).map((i) => <Circle key={i} cx={noise(i + 1) * W} cy={noise(i + 100) * 380} r={0.6 + noise(i + 44) * 1.5} fill="#ffffff" opacity={0.35 + noise(i + 8) * 0.6} />)}
      <Path d="M0 40 C180 -30 260 130 430 60 S700 -40 1024 70 V300 C800 200 660 330 450 280 S180 190 0 310 Z" fill="url(#ribbonC)" />
      <Path d="M0 130 C160 40 300 190 470 110 S800 40 1024 150 V390 C820 280 640 420 470 350 S150 290 0 400 Z" fill="url(#ribbonB)" />
      <Path d="M0 90 C140 190 280 50 430 150 S760 210 1024 70 V340 C860 420 640 330 440 400 S160 330 0 380 Z" fill="url(#ribbonA)" />
      <Path d="M0 440 L110 350 L190 420 L320 300 L430 410 L520 340 L640 440 L770 310 L880 410 L960 350 L1024 400 V600 H0 Z" fill="#0a2430" />
      <Path d="M320 300 L352 331 L334 341 L318 329 L298 345 L287 331 Z M770 310 L800 337 L780 349 L766 335 L748 349 L738 340 Z" fill="#cfeff2" opacity="0.85" />
      <Path d="M0 500 L140 440 L280 500 L420 450 L600 510 L760 450 L900 505 L1024 460 V600 H0 Z" fill="#05141d" />
    </>
  );
}

function Ossidiana({ accent }: { accent: string }) {
  const shards = [
    ['0,0 330,0 210,250 0,180', '#201f1f'], ['330,0 620,0 470,210 210,250', '#121212'], ['620,0 1024,0 1024,130 730,170 470,210', '#2a2826'],
    ['0,180 210,250 130,470 0,430', '#111111'], ['210,250 470,210 540,430 330,520 130,470', '#242221'], ['470,210 730,170 800,390 540,430', '#0f0f0f'],
    ['730,170 1024,130 1024,420 800,390', '#1a1918'], ['0,430 130,470 90,600 0,600', '#262423'], ['130,470 330,520 380,600 90,600', '#0c0c0c'],
    ['330,520 540,430 640,600 380,600', '#191817'], ['540,430 800,390 860,600 640,600', '#2b2926'], ['800,390 1024,420 1024,600 860,600', '#111111'],
  ];
  return (
    <>
      <Defs>
        <RadialGradient id="sheen" cx="0.42" cy="0.35" r="0.55">
          <Stop offset="0" stopColor={accent} stopOpacity="0.3" /><Stop offset="1" stopColor={accent} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {shards.map(([points, fill]) => <Polygon key={points} points={points} fill={fill} stroke="#3b3631" strokeWidth="1" />)}
      <Rect width={W} height={H} fill="url(#sheen)" />
      <Path d="M330 0 L210 250 L470 210 L540 430 L330 520 L380 600 M470 210 L730 170 L1024 130 M540 430 L800 390 L860 600 M0 180 L210 250 L130 470" fill="none" stroke={accent} strokeWidth="2.2" />
      <Ellipse cx="470" cy="210" rx="5" ry="5" fill={accent} /><Ellipse cx="540" cy="430" rx="5" ry="5" fill={accent} /><Ellipse cx="210" cy="250" rx="5" ry="5" fill={accent} />
    </>
  );
}

const heart = 'M0 9 C-3 5 -11 0 -11 -6 C-11 -11 -4 -13 0 -7 C4 -13 11 -11 11 -6 C11 0 3 5 0 9 Z';

/** Gattino seduto, con la base in (0, 0). */
export function Kitten({ x, y, size, fur, belly, flip = 1, asleep }: {
  x: number; y: number; size: number; fur: string; belly: string; flip?: 1 | -1; asleep?: boolean;
}) {
  const ink = '#3a1730';
  return (
    <G transform={`translate(${x} ${y}) scale(${size * flip} ${size})`}>
      <Path d="M30 -10 C62 -6 66 -44 48 -52" fill="none" stroke={fur} strokeWidth="13" strokeLinecap="round" />
      <Path d="M-34 0 C-38 -44 -20 -62 0 -62 C20 -62 38 -44 34 0 Z" fill={fur} />
      <Ellipse cx="0" cy="-18" rx="17" ry="18" fill={belly} />
      <Path d="M-37 -88 L-35 -126 L-10 -110 Z M37 -88 L35 -126 L10 -110 Z" fill={fur} strokeLinejoin="round" stroke={fur} strokeWidth="5" />
      <Path d="M-30 -96 L-30 -115 L-17 -106 Z M30 -96 L30 -115 L17 -106 Z" fill="#ff9dbf" />
      <Ellipse cx="0" cy="-80" rx="41" ry="35" fill={fur} />
      <Ellipse cx="0" cy="-68" rx="16" ry="12" fill={belly} />
      {asleep ? (
        <Path d="M-26 -82 Q-18 -74 -10 -82 M10 -82 Q18 -74 26 -82" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <>
          <Ellipse cx="-18" cy="-82" rx="7" ry="8.5" fill={ink} /><Ellipse cx="18" cy="-82" rx="7" ry="8.5" fill={ink} />
          <Circle cx="-15.5" cy="-85.5" r="2.7" fill="#ffffff" /><Circle cx="20.5" cy="-85.5" r="2.7" fill="#ffffff" />
        </>
      )}
      <Path d="M-4.5 -74 H4.5 L0 -69 Z" fill="#ff6f9f" />
      <Path d="M0 -69 Q-5 -62 -10 -66 M0 -69 Q5 -62 10 -66 M-26 -71 L-48 -75 M-26 -67 L-47 -64 M26 -71 L48 -75 M26 -67 L47 -64" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      <Ellipse cx="-29" cy="-70" rx="6" ry="4" fill="#ff8fb8" opacity="0.7" /><Ellipse cx="29" cy="-70" rx="6" ry="4" fill="#ff8fb8" opacity="0.7" />
      <Ellipse cx="-13" cy="-3" rx="11" ry="7" fill={belly} /><Ellipse cx="13" cy="-3" rx="11" ry="7" fill={belly} />
    </G>
  );
}

/** Tre gattini seduti sul bordo di un pulsante della Home. */
export const KittenRow = memo(function KittenRow({ accent }: { accent: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: -65, left: 0, right: 0, height: 68 }}>
      <Svg width="100%" height="100%" viewBox="0 0 324 68">
        <Kitten x={52} y={66} size={0.5} fur="#f4a259" belly="#fff1dc" />
        <Path d={heart} transform="translate(108 38) scale(1)" fill={accent} />
        <Kitten x={164} y={66} size={0.5} fur="#8f8aa3" belly="#f3f0fa" flip={-1} />
        <Path d={heart} transform="translate(220 38) scale(1)" fill="#ffffff" />
        <Kitten x={274} y={66} size={0.5} fur="#fff4ea" belly="#ffffff" flip={-1} asleep />
      </Svg>
    </View>
  );
});

function Gattini({ accent, covered }: { accent: string; covered?: boolean }) {
  return (
    <>
      <Defs>
        <LinearGradient id="roseSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2a0f3a" /><Stop offset="0.6" stopColor="#7a2a67" /><Stop offset="1" stopColor="#c9527f" />
        </LinearGradient>
      </Defs>
      <Rect width={W} height={H} fill="url(#roseSky)" />
      {range(40).map((i) => <Circle key={i} cx={noise(i + 2) * W} cy={noise(i + 80) * 300} r={0.8 + noise(i + 21) * 1.4} fill="#ffffff" opacity="0.7" />)}
      {/* Nella Home resta intero: il riquadro della musica inizia a x = 614. */}
      <Path d={heart} transform={covered ? 'translate(515 320) scale(8)' : 'translate(512 205) scale(9)'} fill="#c4497c" />
      <Path d={heart} transform={covered ? 'translate(515 320) scale(6.4)' : 'translate(512 205) scale(7.2)'} fill="#d9628f" />
      {range(26).map((i) => (
        <Path key={i} d={heart} transform={`translate(${noise(i + 13) * W} ${40 + noise(i + 57) * 400}) rotate(${noise(i + 5) * 50 - 25}) scale(${0.6 + noise(i + 33) * 1.5})`}
          fill={i % 3 ? accent : '#ffffff'} opacity={0.35 + noise(i + 90) * 0.45} />
      ))}
      <Path d="M0 440 Q128 400 256 432 T512 428 T768 432 T1024 420 V600 H0 Z" fill="#4a1a48" />
      <Path d="M0 474 Q170 440 340 468 T680 464 T1024 462 V600 H0 Z" fill="#33102f" />
      {!covered && (
        <>
          <Kitten x={430} y={446} size={1.25} fur="#f4a259" belly="#fff1dc" />
          <Kitten x={594} y={446} size={1.25} fur="#8f8aa3" belly="#f3f0fa" flip={-1} />
          <Kitten x={196} y={452} size={0.85} fur="#fff4ea" belly="#ffffff" asleep />
          <Kitten x={880} y={452} size={0.95} fur="#5b4a63" belly="#e9dcea" flip={-1} />
          <Path d={heart} transform="translate(512 330) scale(2.2)" fill={accent} />
        </>
      )}
    </>
  );
}

const scenes: Partial<Record<ThemeId, (p: { accent: string; covered?: boolean }) => ReactNode>> = {
  racing: Racing, neon: Neon, abisso: Abisso, aurora: Aurora, ossidiana: Ossidiana, gattini: Gattini,
};

/** Sfondo statico del tema: viene disegnato una volta sola. covered = ci sono sopra i riquadri della Home. */
export const Backdrop = memo(function Backdrop({ id, accent, covered }: { id: ThemeId; accent: string; covered?: boolean }) {
  const Scene = scenes[id];
  if (!Scene) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice"><Scene accent={accent} covered={covered} /></Svg>
    </View>
  );
});
