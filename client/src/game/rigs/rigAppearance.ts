export interface StudentAppearance {
  readonly skinColor: string;
  readonly hairColor: string;
  readonly hairStyle: 0 | 1 | 2 | 3 | 4 | 5;
  readonly shirtColor: string;
  readonly tieColor: string;
  readonly hasGlasses: boolean;
  readonly hasRibbon: boolean;
}

const SKIN_TONES = ['#F2C6A0', '#E5B28A', '#D19972', '#B97E58', '#F6D5B8'] as const;
const HAIR_COLORS = ['#1F2421', '#3B2A22', '#2C1E18', '#4A3525', '#15191C'] as const;
const SHIRT_COLORS = ['#FFFDF7', '#EBF3FA', '#F4F7EC', '#FDF5E6'] as const;
const TIE_COLORS = ['#1E3A2F', '#D64545', '#2B5B84', '#8B5A2B', '#2E8B57'] as const;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getStudentAppearance(playerId: string): StudentAppearance {
  const h = hashString(playerId);
  return {
    skinColor: SKIN_TONES[h % SKIN_TONES.length] ?? '#E5B28A',
    hairColor: HAIR_COLORS[(h >> 3) % HAIR_COLORS.length] ?? '#1F2421',
    hairStyle: ((h >> 6) % 6) as 0 | 1 | 2 | 3 | 4 | 5,
    shirtColor: SHIRT_COLORS[(h >> 9) % SHIRT_COLORS.length] ?? '#FFFDF7',
    tieColor: TIE_COLORS[(h >> 12) % TIE_COLORS.length] ?? '#1E3A2F',
    hasGlasses: ((h >> 15) % 4) === 0,
    hasRibbon: ((h >> 17) % 5) === 0,
  };
}
