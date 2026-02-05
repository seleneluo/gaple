import React from 'react';
import { Card, Suit } from '../types';

interface Props {
  card: Card;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}

export const CardView: React.FC<Props> = ({ 
  card, 
  onClick, 
  selected, 
  disabled, 
  className = ""
}) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const suitIcons: Record<Suit, string> = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠'
  };

  return (
    <div 
      onClick={!disabled ? onClick : undefined}
      className={`
        w-28 h-40 bg-white rounded-xl shadow-2xl border border-zinc-300 flex flex-col justify-between p-2
        transition-all transform select-none cursor-pointer overflow-hidden relative
        ${selected ? '-translate-y-8 ring-4 ring-yellow-500 z-50 scale-110 shadow-[0_20px_40px_rgba(0,0,0,0.4)]' : ''}
        ${disabled ? 'opacity-40 grayscale' : 'hover:scale-105 active:scale-90'}
        ${isRed ? 'text-red-600' : 'text-zinc-900'}
        ${className}
      `}
    >
      {/* Top Corner Value */}
      <div className="flex flex-col items-center leading-[1] w-fit">
        <span className="text-xl font-black">{card.value}</span>
        <span className="text-sm">{suitIcons[card.suit]}</span>
      </div>
      
      {/* Main Center Suit - 使用绝对定位确保视觉中心绝对居中 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-[72px] leading-none mb-2">
          {suitIcons[card.suit]}
        </div>
      </div>

      {/* Bottom Corner Value (Rotated) */}
      <div className="flex flex-col items-center leading-[1] w-fit self-end rotate-180">
        <span className="text-xl font-black">{card.value}</span>
        <span className="text-sm">{suitIcons[card.suit]}</span>
      </div>

      {/* 装饰线条 - 增加 Sultan 质感 */}
      {selected && (
        <div className="absolute inset-1 border border-yellow-500/30 rounded-lg pointer-events-none" />
      )}
    </div>
  );
};
