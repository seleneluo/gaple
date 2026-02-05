import React from 'react';
import { DominoSide } from '../types';

interface Props {
  sideA: DominoSide;
  sideB: DominoSide;
  isVertical?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  isBoardTile?: boolean;
  isHighlighted?: boolean;
  className?: string;
}

const DotMatrix = ({ side }: { side: number }) => {
  const dotPositions: Record<number, number[]> = {
    0: [],
    1: [4],
    2: [2, 6],
    3: [2, 4, 6],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  const activeDots = dotPositions[side] || [];

  return (
    <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-1 gap-0.5 pointer-events-none">
      {[...Array(9)].map((_, i) => (
        <div key={i} className="flex items-center justify-center w-full h-full">
          {activeDots.includes(i) && (
            <div className="w-[80%] h-[80%] aspect-square bg-[#1a1a1a] rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]" />
          )}
        </div>
      ))}
    </div>
  );
};

export const DominoTileView: React.FC<Props> = ({ 
  sideA, 
  sideB, 
  isVertical = true, 
  onClick, 
  disabled, 
  isBoardTile = false,
  isHighlighted = false,
  className = "" 
}) => {
  // 紧凑型尺寸比例
  const baseW = isBoardTile ? 38 : 52; 
  const baseH = isBoardTile ? 76 : 104; 

  const style = {
    width: isVertical ? `${baseW}px` : `${baseH}px`,
    minWidth: isVertical ? `${baseW}px` : `${baseH}px`,
    height: isVertical ? `${baseH}px` : `${baseW}px`,
    minHeight: isVertical ? `${baseH}px` : `${baseW}px`,
  };

  return (
    <div 
      onClick={!disabled ? onClick : undefined}
      style={style}
      className={`
        bg-gradient-to-br from-[#fefefe] to-[#dcdbc8] rounded-md
        shadow-[2px_4px_8px_rgba(0,0,0,0.6),inset_0_-2px_4px_rgba(0,0,0,0.1)] 
        border-[1.5px] border-[#9b8b73] flex 
        ${isVertical ? 'flex-col' : 'flex-row'}
        transition-all duration-200 cursor-pointer shrink-0 overflow-hidden
        ${disabled && !isBoardTile ? 'opacity-30 grayscale scale-95' : 'opacity-100'}
        ${isHighlighted ? 'ring-[3px] ring-yellow-400 ring-offset-1 ring-offset-green-950 z-10 scale-105 shadow-[0_0_15px_rgba(251,191,36,0.5)]' : ''}
        ${!disabled ? 'active:scale-90' : ''}
        ${className}
      `}
    >
      <div className={`flex-1 flex items-center justify-center ${isVertical ? 'border-b-[1.5px]' : 'border-r-[1.5px]'} border-[#bdb19b]`}>
        <div className="w-full h-full p-0.5"><DotMatrix side={sideA} /></div>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full h-full p-0.5"><DotMatrix side={sideB} /></div>
      </div>
    </div>
  );
};