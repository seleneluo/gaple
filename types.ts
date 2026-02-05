
export type DominoSide = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DominoTile {
  id: string;
  sideA: DominoSide;
  sideB: DominoSide;
  isVertical?: boolean;
}

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit;
  value: CardValue;
  rank: number;
}

export type GameMode = 'LOBBY' | 'GAPLE' | 'QIUQIU' | 'REMI' | 'SHOP' | 'SOCIAL';

export interface Player {
  id: string;
  name: string;
  avatarSeed: string;
  hand: DominoTile[] | Card[];
  score: number;
  chips: number;
  isAI: boolean;
}

export interface GapleGameState {
  board: {
    tiles: DominoTile[];
    leftEnd: number | null;
    rightEnd: number | null;
  };
  players: Player[];
  currentPlayerIndex: number;
  status: 'WAITING' | 'PLAYING' | 'FINISHED';
  winner: string | null;
}

export interface QiuQiuHand {
  pair1: [DominoTile, DominoTile];
  pair2: [DominoTile, DominoTile];
  score1: number;
  score2: number;
  specialType?: string;
}
