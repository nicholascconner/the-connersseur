import Image from 'next/image';

interface MarqueeLogoProps {
  size?: 'small' | 'medium' | 'large' | 'fill';
}

export default function MarqueeLogo({ size = 'large' }: MarqueeLogoProps) {
  const sizeClasses = {
    small: 'w-[240px] max-w-full mx-auto',
    medium: 'w-[320px] max-w-full mx-auto',
    large: 'w-[420px] max-w-full mx-auto',
    fill: 'w-full',
  };

  return (
    <div className={sizeClasses[size]}>
      <Image
        src="/logo-connerseur.png"
        alt="The Connerseur"
        width={2360}
        height={1640}
        className="w-full h-auto"
        priority
      />
    </div>
  );
}
