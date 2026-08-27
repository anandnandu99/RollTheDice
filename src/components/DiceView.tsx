import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface DiceProps {
  key?: React.Key;
  value: number; // 1 to 6
  isRolling: boolean;
  isMatch?: boolean;
  index: number;
  rollTriggerCount?: number;
}

// 3D rotation angles to bring each face to front
const FACE_ROTATIONS: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 90, y: 0 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  5: { x: -90, y: 0 },
  6: { x: 0, y: 180 },
};

export function DiceView({ value, isRolling, isMatch, index, rollTriggerCount = 0 }: DiceProps) {
  // Generate a random multi-turn tumble per die roll
  const tumbleMultiplier = useMemo(() => {
    return {
      extraX: (2 + (index % 3)) * 360,
      extraY: (3 + ((index + 1) % 3)) * 360,
      extraZ: (index % 2 === 0 ? 1 : -1) * 360,
    };
  }, [index, rollTriggerCount]);

  const targetRotation = FACE_ROTATIONS[value] || FACE_ROTATIONS[1];
  const finalX = targetRotation.x;
  const finalY = targetRotation.y;

  // Render pip dots for any of the 6 faces
  const renderFacePips = (faceNum: number) => {
    const isThisFaceTheWinningHit = isMatch && faceNum === value;

    const pipClass = isThisFaceTheWinningHit
      ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]'
      : faceNum === 1
      ? 'bg-rose-500 shadow-inner'
      : 'bg-slate-900 shadow-inner';

    switch (faceNum) {
      case 1:
        return (
          <div className="w-full h-full flex items-center justify-center p-1.5 sm:p-2">
            <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full ${pipClass}`} />
          </div>
        );
      case 2:
        return (
          <div className="w-full h-full flex justify-between p-2 sm:p-2.5">
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full self-start ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full self-end ${pipClass}`} />
          </div>
        );
      case 3:
        return (
          <div className="w-full h-full flex justify-between p-2 sm:p-2.5">
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full self-start ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full self-center ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full self-end ${pipClass}`} />
          </div>
        );
      case 4:
        return (
          <div className="w-full h-full grid grid-cols-2 grid-rows-2 p-2 sm:p-2.5 place-items-center">
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
          </div>
        );
      case 5:
        return (
          <div className="w-full h-full relative p-2 sm:p-2.5">
            <div className="grid grid-cols-2 grid-rows-2 h-full place-items-center">
              <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
              <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
              <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
              <span className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
            </div>
            <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full ${pipClass}`} />
          </div>
        );
      case 6:
        return (
          <div className="w-full h-full grid grid-cols-2 grid-rows-3 p-1.5 sm:p-2 place-items-center gap-y-0.5 sm:gap-y-1">
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
            <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${pipClass}`} />
          </div>
        );
      default:
        return null;
    }
  };

  // 3D Cube Face styles
  const getFaceTransform = (faceNum: number) => {
    // 60px cube on mobile, 72px on sm/md
    const d = '30px';
    switch (faceNum) {
      case 1: // Front
        return `rotateY(0deg) translateZ(${d})`;
      case 2: // Bottom
        return `rotateX(-90deg) translateZ(${d})`;
      case 3: // Right
        return `rotateY(90deg) translateZ(${d})`;
      case 4: // Left
        return `rotateY(-90deg) translateZ(${d})`;
      case 5: // Top
        return `rotateX(90deg) translateZ(${d})`;
      case 6: // Back
        return `rotateY(180deg) translateZ(${d})`;
      default:
        return '';
    }
  };

  return (
    <div className="relative flex flex-col items-center select-none py-1 sm:py-2 px-1">
      {/* 3D Perspective Viewport */}
      <div className="w-15 h-15 sm:w-18 sm:h-18 md:w-20 md:h-20 perspective-1000 flex items-center justify-center relative">
        {/* Animated 3D Cube */}
        <motion.div
          id={`dice-cube-${index}`}
          className="w-15 h-15 sm:w-16 sm:h-16 md:w-16 md:h-16 preserve-3d relative cursor-default"
          initial={false}
          animate={
            isRolling
              ? {
                  rotateX: [0, 360 + tumbleMultiplier.extraX, 720 + tumbleMultiplier.extraX],
                  rotateY: [0, 540 + tumbleMultiplier.extraY, 1080 + tumbleMultiplier.extraY],
                  rotateZ: [0, tumbleMultiplier.extraZ, tumbleMultiplier.extraZ * 1.5],
                  y: [0, -40, 10, -20, 0],
                  scale: [1, 1.1, 0.95, 1.05, 1],
                }
              : {
                  rotateX: finalX,
                  rotateY: finalY,
                  rotateZ: 0,
                  y: 0,
                  scale: isMatch ? 1.08 : 1,
                }
          }
          transition={
            isRolling
              ? {
                  duration: 1.15,
                  ease: 'easeInOut',
                  delay: index * 0.05,
                }
              : {
                  type: 'spring',
                  stiffness: 180,
                  damping: 14,
                }
          }
        >
          {/* 6 Cube Faces (1 to 6) */}
          {([1, 2, 3, 4, 5, 6] as const).map((faceNum) => {
            const isWinnerFace = isMatch && !isRolling && faceNum === value;
            return (
              <div
                key={faceNum}
                className={`dice-face rounded-xl sm:rounded-2xl border transition-colors duration-300 shadow-sm flex items-center justify-center ${
                  isWinnerFace
                    ? 'bg-gradient-to-br from-amber-100 via-amber-200 to-amber-300 border-2 border-amber-400 ring-2 ring-amber-400/50 text-slate-950'
                    : 'bg-gradient-to-br from-white via-slate-100 to-slate-200 border border-slate-300/90 text-slate-900 shadow-[inset_0_2px_4px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(0,0,0,0.15)]'
                }`}
                style={{
                  transform: getFaceTransform(faceNum),
                }}
              >
                {/* Inner Face Inset */}
                <div
                  className={`w-full h-full rounded-lg sm:rounded-xl flex items-center justify-center relative ${
                    isWinnerFace ? 'bg-amber-100/60' : 'bg-slate-50/40'
                  }`}
                >
                  {renderFacePips(faceNum)}
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Dynamic Table Contact Shadow */}
        <motion.div
          className="absolute -bottom-1.5 w-12 sm:w-14 h-3.5 rounded-full bg-slate-950/80 blur-[3px] pointer-events-none"
          animate={
            isRolling
              ? {
                  scale: [1, 0.4, 1.2, 0.6, 1],
                  opacity: [0.8, 0.2, 0.9, 0.3, 0.8],
                }
              : {
                  scale: isMatch ? 1.15 : 1,
                  opacity: 0.85,
                }
          }
          transition={
            isRolling
              ? {
                  duration: 1.15,
                  ease: 'easeInOut',
                  delay: index * 0.05,
                }
              : {
                  duration: 0.3,
                }
          }
        />

        {/* Match Celebration Hit Tag */}
        {isMatch && !isRolling && (
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 6 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 15 }}
            className="absolute -top-2.5 -right-1.5 z-20 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full shadow-md border border-emerald-300 flex items-center tracking-wider"
          >
            Hit
          </motion.div>
        )}
      </div>

      <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mt-2 font-mono">
        Die #{index + 1}
      </span>
    </div>
  );
}
