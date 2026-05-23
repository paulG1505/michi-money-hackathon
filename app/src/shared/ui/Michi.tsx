import { motion } from 'framer-motion';

export type MichiMood =
  | 'idle'
  | 'profesor'
  | 'celebra'
  | 'celebra-pie'
  | 'desagrado'
  | 'triste'
  | 'cocina'
  | 'amor';

const SRC: Record<MichiMood, string> = {
  idle: '/assets/michi/idle.png',
  profesor: '/assets/michi/profesor.png',
  celebra: '/assets/michi/celebra.png',
  'celebra-pie': '/assets/michi/celebra-pie.png',
  desagrado: '/assets/michi/desagrado.png',
  triste: '/assets/michi/triste.png',
  cocina: '/assets/michi/cocina.png',
  amor: '/assets/michi/amor.png',
};

interface Props {
  mood?: MichiMood;
  size?: number;
  floating?: boolean;
  className?: string;
}

export function Michi({ mood = 'idle', size = 160, floating = false, className }: Props) {
  return (
    <motion.img
      key={mood}
      src={SRC[mood]}
      alt={`Michi ${mood}`}
      width={size}
      height={size}
      className={`select-none pointer-events-none ${floating ? 'animate-floaty' : ''} ${className ?? ''}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
    />
  );
}
