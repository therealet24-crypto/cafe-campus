import { MascotId } from '../types/campus';

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    mascotId: MascotId;
  }[];
}

export const ARCHETYPE_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'It is 2:00 PM on a Wednesday between lectures. What is your move?',
    options: [
      { label: 'Noise-cancelling headphones on, grinding slides', mascotId: 'locked-in-latte' },
      { label: 'Collapsing into a sofa booth with cheesecake', mascotId: 'burnt-out-brownie' },
      { label: 'Sketching ideas & moodboards with an Ice Blended', mascotId: 'flow-state-frappe' },
      { label: 'Meeting the whole project group for a catch-up', mascotId: 'care-free-croissant' },
    ],
  },
  {
    id: 'q2',
    question: 'Pick your non-negotiable café table requirement:',
    options: [
      { label: 'Wall socket + fast Wi-Fi right beside my seat', mascotId: 'locked-in-latte' },
      { label: 'Warm lighting and zero rush to leave', mascotId: 'burnt-out-brownie' },
      { label: 'Big table space for iPad + laptop + notes', mascotId: 'flow-state-frappe' },
      { label: 'Room for 4+ friends to pull up chairs', mascotId: 'care-free-croissant' },
    ],
  },
  {
    id: 'q3',
    question: 'Your ideal CBTL order right now:',
    options: [
      { label: 'Classic Cappuccino — clean, bold, no nonsense', mascotId: 'locked-in-latte' },
      { label: 'Chicago Cheesecake + warm Spiced Mocha', mascotId: 'burnt-out-brownie' },
      { label: 'The Original Mocha Ice Blended® with extra swirl', mascotId: 'flow-state-frappe' },
      { label: 'Butter Croissant & Matcha Latte to share', mascotId: 'care-free-croissant' },
    ],
  },
];
