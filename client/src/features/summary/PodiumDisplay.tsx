import type { PodiumEntry } from '@kot/shared';
import { Crown } from 'lucide-react';

export interface PodiumDisplayProps {
  readonly podium: readonly PodiumEntry[];
  readonly pointsShort: string;
}

const HEIGHT_BY_RANK: Readonly<Record<1 | 2 | 3, string>> = {
  1: 'h-28 bg-[#F4D35E] border-[#B8921E]',
  2: 'h-20 bg-[#FFFDF7] border-[#8B5A2B]',
  3: 'h-16 bg-[#E4DEC9] border-[#8B5A2B]',
};

export function PodiumDisplay({ podium, pointsShort }: PodiumDisplayProps) {
  const first = podium.find((p) => p.rank === 1);
  const second = podium.find((p) => p.rank === 2);
  const third = podium.find((p) => p.rank === 3);
  const ordered = [second, first, third].filter((x): x is PodiumEntry => Boolean(x));

  return (
    <div className="flex items-end justify-center gap-3 pt-2">
      {ordered.map((entry) => (
        <div key={entry.playerId} className="flex w-28 flex-col items-center text-center">
          {entry.rank === 1 ? <Crown size={20} className="mb-1 text-[#C8A227]" /> : null}
          <div className="w-full truncate text-xs font-extrabold text-[#1F2421]">
            {entry.playerName}
          </div>
          <div className="mb-1 text-xs font-bold tabular-nums text-[#525B56]">
            {`${entry.score} ${pointsShort}`}
          </div>
          <div
            className={`flex w-full items-center justify-center rounded-t-xl border-2 font-extrabold text-[#1F2421] ${HEIGHT_BY_RANK[entry.rank]}`}
          >
            {`#${entry.rank}`}
          </div>
        </div>
      ))}
    </div>
  );
}
