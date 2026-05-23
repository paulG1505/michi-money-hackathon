import type { ReactNode } from 'react';
import type { AgeBucket } from '@domain/player-profile/age-bucket';

const SRC: Record<AgeBucket, string> = {
  kid: '/assets/biomas/kid.png',
  tween: '/assets/biomas/tween.png',
  teen: '/assets/biomas/teen.png',
};

interface Props {
  bucket: AgeBucket;
  children?: ReactNode;
  className?: string;
}

export function Bioma({ bucket, children, className }: Props) {
  return (
    <div className={`relative w-full h-full overflow-hidden ${className ?? ''}`}>
      <img
        src={SRC[bucket]}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-michi-cream/10" />
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
