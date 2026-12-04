// Small inline icon set (stroke icons, inherit currentColor).
import { useId, type SVGProps } from 'react';
const base = (p: SVGProps<SVGSVGElement>) => ({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...p });
export const IconSound = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>;
export const IconMute = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m17 9 5 5M22 9l-5 5" /></svg>;
export const IconBack = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="m15 18-6-6 6-6" /></svg>;
export const IconClose = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const IconPlay = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)} fill="currentColor" stroke="none"><path d="M7 4.5v15l13-7.5z" /></svg>;
export const IconPause = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)} fill="currentColor" stroke="none"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
export const IconShard = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="m12 2 6 7-6 13L6 9z" /><path d="M6 9h12M12 2v20" /></svg>;
export const IconHouse = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></svg>;
export const IconPhone = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></svg>;
export const IconGlass = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M6 3h12l-1 7a5 5 0 0 1-10 0z" /><path d="M12 15v6M8 21h8" /></svg>;
export const IconStore = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M4 7h16l-1 13H5z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>;
export const IconLock = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
export const IconChat = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M4 5h16v11H9l-5 4z" /></svg>;
export const IconNote = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M6 3h9l4 4v14H6z" /><path d="M9 11h7M9 15h7M9 7h3" /></svg>;
export const IconCamera = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="3" y="6" width="18" height="14" rx="3" /><circle cx="12" cy="13" r="4" /><path d="M8 6l2-3h4l2 3" /></svg>;
export const IconMic = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></svg>;
export const IconRadio = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="3" y="8" width="18" height="13" rx="2" /><path d="m7 8 10-5" /><circle cx="15" cy="14" r="3" /><path d="M6 12h4M6 16h4" /></svg>;
export const IconPhoto = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg>;
export const IconSettings = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" /></svg>;
/** Soul: a glittering silver mist spiral. */
export function Gem({ size }: { color?: string; size?: number }) {
  const id = useId();
  return (
    <svg className="gem soul-ic" viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <defs>
        <radialGradient id={`${id}m`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffffff" stopOpacity=".9" /><stop offset=".55" stopColor="#c9d3e6" stopOpacity=".35" /><stop offset="1" stopColor="#c9d3e6" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#b9c3d6" /><stop offset="1" stopColor="#f2f5ff" /></linearGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${id}m)`} />
      <path className="spiral" d="M12.4 12.2c.6-.5.2-1.5-.6-1.4-1.2.1-1.6 1.6-.9 2.5 1 1.3 3.1.9 3.7-.6.8-1.9-.6-4-2.6-4.3-2.6-.4-4.8 1.6-4.8 4.2 0 3.1 3 5.2 5.9 4.5 3.4-.8 5.1-4.6 3.8-7.8" fill="none" stroke={`url(#${id}s)`} strokeWidth="2.2" strokeLinecap="round" />
      <circle className="glint g1" cx="18.5" cy="5.5" r="1.1" fill="#fff" />
      <circle className="glint g2" cx="5" cy="17.5" r=".8" fill="#fff" />
    </svg>
  );
}

/** Credits: a glittering green pentagon. */
export function Coin({ size }: { size?: number }) {
  const id = useId();
  return (
    <svg className="gem credit-ic" viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b6ffd2" /><stop offset=".45" stopColor="#3fdc85" /><stop offset="1" stopColor="#0d7a43" /></linearGradient>
      </defs>
      <path d="M12 1.5 22.5 9.1 18.5 21.5H5.5L1.5 9.1z" fill={`url(#${id}g)`} stroke="#d9ffe8" strokeWidth=".9" strokeLinejoin="round" />
      <path d="M12 6.2 17.2 10l-2 6.1H8.8l-2-6.1z" fill="none" stroke="#0a5a30" strokeOpacity=".55" strokeWidth="1" strokeLinejoin="round" />
      <path d="M12 1.5v4.7M22.5 9.1 17.2 10M18.5 21.5l-3.3-5.4M5.5 21.5l3.3-5.4M1.5 9.1 6.8 10" stroke="#e9fff2" strokeOpacity=".45" strokeWidth=".7" />
      <circle className="glint g1" cx="8" cy="7.5" r="1" fill="#fff" />
      <circle className="glint g2" cx="17" cy="15" r=".7" fill="#fff" />
    </svg>
  );
}
