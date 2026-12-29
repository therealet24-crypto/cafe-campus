import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { ARCHETYPE_QUIZ } from '../../data/quiz';
import { MascotId } from '../../types/campus';
import { sfx } from '../../utils/soundEffects';

interface ArchetypeQuizModalProps {
  onSelectMascot: (mascotId: MascotId) => void;
  onClose: () => void;
}

export const ArchetypeQuizModal: React.FC<ArchetypeQuizModalProps> = ({
  onSelectMascot,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const [votes, setVotes] = useState<MascotId[]>([]);

  const question = ARCHETYPE_QUIZ[step];

  const handleAnswer = (mascotId: MascotId) => {
    sfx.playClick(560, 0.05);
    const nextVotes = [...votes, mascotId];
    if (step + 1 < ARCHETYPE_QUIZ.length) {
      setVotes(nextVotes);
      setStep(step + 1);
    } else {
      // Pick top voted mascot
      const counts = nextVotes.reduce<Record<string, number>>((acc, id) => {
        acc[id] = (acc[id] ?? 0) + 1;
        return acc;
      }, {});
      const winner = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        mascotId) as MascotId;
      sfx.playSuccessChime(true);
      onSelectMascot(winner);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1E16]/60 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="game-card w-full max-w-sm p-5 bg-[#FFFDF9]"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[10px] font-extrabold uppercase">
            Archetype Quiz ({step + 1}/{ARCHETYPE_QUIZ.length})
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg border-2 border-[#2C1E16] bg-[#FAF6F0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="font-display font-extrabold text-lg text-[#2C1E16] leading-snug mb-3">
          {question.question}
        </h3>

        <div className="space-y-2">
          {question.options.map((opt) => (
            <button
              key={opt.mascotId}
              type="button"
              onClick={() => handleAnswer(opt.mascotId)}
              className="tactile-btn w-full text-left p-3 rounded-xl bg-[#FAF6F0] hover:bg-[#F7E8B5] text-xs font-bold text-[#2C1E16]"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
