import { MAX_PLAYERS, type BenchRow, type PlayerPublicState } from '@kot/shared';
import { Bot, Crown, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { PaperCard } from '../../components/ui/PaperCard';
import { translate } from '../../i18n';
import { useGameStore } from '../../stores/gameStore';
import { useUiStore } from '../../stores/uiStore';

const ROW_LIST: readonly { row: BenchRow; key: string }[] = [
  { row: 1, key: 'waiting.row1' },
  { row: 2, key: 'waiting.row2' },
  { row: 3, key: 'waiting.row3' },
];

export function BenchPreviewCard() {
  const lang = useUiStore((s) => s.lang);
  const room = useGameStore((s) => s.room);
  const localId = useGameStore((s) => s.playerId);

  const players: readonly PlayerPublicState[] = room?.players ?? [];

  return (
    <PaperCard
      title={translate(lang, 'waiting.seatingTitle')}
      headerRight={
        <Badge tone="yellow" icon={<Users size={14} />}>
          {`${players.length} / ${MAX_PLAYERS}`}
        </Badge>
      }
    >
      <p className="mb-3 text-xs font-medium text-[#525B56]">
        {translate(lang, 'waiting.seatingSubtitle')}
      </p>

      <div className="mb-3 rounded-xl border-2 border-[#8B5A2B] bg-[#1E3A2F] py-1.5 text-center text-xs font-bold tracking-wider text-[#F4D35E]">
        CHALKBOARD
      </div>

      <div className="space-y-2.5">
        {ROW_LIST.map(({ row, key }) => {
          const rowPlayers = players.filter((p) => p.row === row);
          return (
            <div
              key={row}
              className="rounded-xl border-2 border-[#8B5A2B]/40 bg-[#A46B39]/15 p-2.5"
            >
              <div className="mb-1.5 text-xs font-bold text-[#7C4D25]">{translate(lang, key)}</div>
              <div className="grid min-h-[40px] grid-cols-3 gap-2">
                {rowPlayers.length === 0 ? (
                  <div className="col-span-3 flex items-center justify-center text-xs text-[#525B56]/70">
                    —
                  </div>
                ) : (
                  rowPlayers.map((p) => {
                    const isLocal = p.id === localId;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold ${
                          isLocal
                            ? 'border-[#B8921E] bg-[#F4D35E] text-[#1F2421]'
                            : 'border-[#8B5A2B]/40 bg-[#FFFDF7] text-[#1F2421]'
                        }`}
                      >
                        {p.isHost ? <Crown size={13} className="shrink-0 text-[#8B5A2B]" /> : null}
                        {p.isBot ? <Bot size={13} className="shrink-0 text-[#2E8B57]" /> : null}
                        <span className="truncate">{p.name}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-center text-xs font-semibold text-[#525B56]">
        {translate(lang, 'waiting.seatedCount', { count: players.length })}
      </p>
    </PaperCard>
  );
}
