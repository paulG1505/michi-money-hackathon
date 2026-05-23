import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState } from 'react';

interface Props {
  dilema: string;
  labelSi: string;
  labelNo: string;
  onChoose: (choice: 'si' | 'no') => void;
}

const THRESHOLD = 120;

export function SwipeCard({ dilema, labelSi, labelNo, onChoose }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const bgSi = useTransform(x, [0, THRESHOLD], ['rgba(34,197,94,0)', 'rgba(34,197,94,0.25)']);
  const bgNo = useTransform(x, [-THRESHOLD, 0], ['rgba(239,68,68,0.25)', 'rgba(239,68,68,0)']);
  const [locked, setLocked] = useState(false);

  return (
    <motion.div
      drag={locked ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate }}
      onDragEnd={(_, info) => {
        if (locked) return;
        if (info.offset.x > THRESHOLD) {
          setLocked(true);
          onChoose('si');
        } else if (info.offset.x < -THRESHOLD) {
          setLocked(true);
          onChoose('no');
        }
      }}
      className="relative w-full max-w-sm aspect-[3/4] panel flex flex-col justify-between p-6 cursor-grab active:cursor-grabbing"
    >
      <motion.div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ background: bgSi }} />
      <motion.div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ background: bgNo }} />
      <div className="relative flex justify-between text-xs font-bold opacity-50">
        <span>← {labelNo}</span>
        <span>{labelSi} →</span>
      </div>
      <p className="relative font-display text-xl text-center px-4">{dilema}</p>
      <div className="relative text-center text-xs text-michi-dark/50">
        Desliza para decidir
      </div>
    </motion.div>
  );
}
