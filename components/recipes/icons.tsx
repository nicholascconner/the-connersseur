type P = { className?: string; size?: number };
const base = (size = 18) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const BookIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5M9 8h6" /></svg>
);
export const CloseIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const PlusIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.4}><path d="M12 5v14M5 12h14" /></svg>
);
export const SearchIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const CheckIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} strokeWidth={3}><path d="m5 12 5 5L20 7" /></svg>
);
export const AlertIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} strokeWidth={3}><path d="M12 7v6M12 17h.01" /></svg>
);
export const MoonIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
);
export const CameraIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} strokeWidth={1.8}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const StarIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className} fill="currentColor" stroke="none"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>
);
export const BackIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}><path d="M15 5l-7 7 7 7" /></svg>
);
export const ChevronIcon = ({ className, size, dir = 'right' }: P & { dir?: 'left' | 'right' }) => (
  <svg {...base(size)} className={className}><path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>
);
export const TrashIcon = ({ className, size }: P) => (
  <svg {...base(size)} className={className}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
);

// Placeholder when a drink has no photo yet
export const GlassArt = ({ className, size = 64 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" aria-hidden className={className}>
    <path d="M10 14h28l-2.5 26a2 2 0 0 1-2 1.8H14.5a2 2 0 0 1-2-1.8z" />
    <path d="M30 18c3 0 5 2 6 4" stroke="#F2A900" strokeWidth={2.4} strokeLinecap="round" />
  </svg>
);
