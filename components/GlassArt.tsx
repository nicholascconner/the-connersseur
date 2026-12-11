/** Hand-drawn style glass, used where a drink has no photo. Picks a shape from the category/name. */
export default function GlassArt({ name, category, className = '' }: { name: string; category: string; className?: string }) {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  const stroke = '#8E1410';
  let shape: 'coupe' | 'martini' | 'rocks' | 'wine' | 'highball' | 'beer' = 'rocks';
  if (c.includes('wine') || n.includes('wine') || n.includes('champagne') || n.includes('prosecco')) shape = 'wine';
  else if (c.includes('beer')) shape = 'beer';
  else if (n.includes('martini') || n.includes('cosmo') || n.includes('vesper')) shape = 'martini';
  else if (n.includes('sour') || n.includes('daiquiri') || n.includes('gimlet') || n.includes('margarita') || n.includes('sidecar') || n.includes('manhattan') || n.includes('aviation')) shape = 'coupe';
  else if (n.includes('mule') || n.includes('collins') || n.includes('mojito') || n.includes('highball') || n.includes('spritz') || n.includes('cup') || n.includes('tonic') || n.includes('soda') || c.includes('non')) shape = 'highball';

  return (
    <svg viewBox="0 0 40 48" fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className={className}>
      {shape === 'martini' && (<><path d="M4 6h32L20 24z" /><path d="M20 24v18M12 42h16" /><circle cx="25" cy="13" r="2.5" fill="#5C6824" stroke="none" /></>)}
      {shape === 'coupe' && (<><path d="M5 9h30c0 8-7 13-15 13S5 17 5 9z" /><path d="M20 22v20M12 42h16" /><path d="M8 12h24" opacity=".35" /></>)}
      {shape === 'wine' && (<><path d="M11 5h18c1 9-2 17-9 17S10 14 11 5z" /><path d="M20 22v20M13 42h14" /><path d="M11.5 12h17" opacity=".35" /></>)}
      {shape === 'rocks' && (<><path d="M8 14h24l-2 26H10z" /><path d="M13 22h9v8h-9z" opacity=".45" /><path d="M24 5l-6 14" stroke="#F2A900" /></>)}
      {shape === 'highball' && (<><path d="M11 6h18l-2 36H13z" /><path d="M12 16h16" opacity=".35" /><circle cx="25" cy="11" r="3" stroke="#5C6824" /></>)}
      {shape === 'beer' && (<><path d="M10 10h18v30H10z" /><path d="M28 16h4v14h-4" /><path d="M10 10c2-4 16-4 18 0" stroke="#F2A900" /></>)}
    </svg>
  );
}
