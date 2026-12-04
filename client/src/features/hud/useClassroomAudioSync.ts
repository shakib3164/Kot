import { useEffect, useRef } from 'react';
import { classroomAudio } from '../../audio';
import { useGameStore } from '../../stores/gameStore';

export function useClassroomAudioSync(): void {
  const teacherState = useGameStore((s) => s.match?.teacher.state ?? null);
  const lastLaunch = useGameStore((s) => s.lastLaunch);
  const lastImpact = useGameStore((s) => s.lastImpact);
  const lastCatch = useGameStore((s) => s.lastCatch);
  const localId = useGameStore((s) => s.playerId);

  const launchIdRef = useRef<string | null>(null);
  const impactIdRef = useRef<string | null>(null);
  const catchTimeRef = useRef<number>(0);

  useEffect(() => {
    classroomAudio.syncTeacherState(teacherState);
    return () => {
      classroomAudio.stopAllLoops();
    };
  }, [teacherState]);

  useEffect(() => {
    if (!lastLaunch || lastLaunch.projectileId === launchIdRef.current) return;
    launchIdRef.current = lastLaunch.projectileId;
    if (lastLaunch.throwerId === localId) {
      classroomAudio.playLaunch();
    }
  }, [lastLaunch, localId]);

  useEffect(() => {
    if (!lastImpact || lastImpact.projectileId === impactIdRef.current) return;
    impactIdRef.current = lastImpact.projectileId;
    classroomAudio.playImpact(lastImpact.itemId);
  }, [lastImpact]);

  useEffect(() => {
    if (!lastCatch || lastCatch.serverNowMs <= catchTimeRef.current) return;
    catchTimeRef.current = lastCatch.serverNowMs;
    classroomAudio.playCaught();
  }, [lastCatch]);
}
