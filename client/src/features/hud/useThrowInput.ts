import { useCallback, useEffect, useRef, useState } from 'react';
import { classroomAudio } from '../../audio';
import { emitChargeCancel, emitChargeStart } from '../../services/socket/socketClient';
import { useGameStore } from '../../stores/gameStore';

export interface ThrowInputHandlers {
  readonly isHolding: boolean;
  readonly onPointerDown: () => void;
  readonly onPointerUp: () => void;
  readonly onPointerCancel: () => void;
}

export function useThrowInput(disabled: boolean): ThrowInputHandlers {
  const [isHolding, setIsHolding] = useState(false);
  const holdingRef = useRef(false);

  const beginHold = useCallback(() => {
    if (disabled || holdingRef.current) return;
    holdingRef.current = true;
    setIsHolding(true);
    classroomAudio.unlock();
    const state = useGameStore.getState();
    const localPlayer = state.match?.players.find((p) => p.id === state.playerId);
    const chargeMs = localPlayer?.requiredChargeMs ?? 1800;
    emitChargeStart();
    classroomAudio.startChargeHum(chargeMs);
  }, [disabled]);

  const endHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setIsHolding(false);
    emitChargeCancel();
    classroomAudio.stopChargeHum(true);
  }, []);

  useEffect(() => {
    if (disabled && holdingRef.current) {
      holdingRef.current = false;
      setIsHolding(false);
      classroomAudio.stopChargeHum(false);
    }
  }, [disabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      beginHold();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      endHold();
    };

    const onVisibility = () => {
      if (document.hidden) endHold();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', endHold);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', endHold);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [beginHold, endHold]);

  return {
    isHolding,
    onPointerDown: beginHold,
    onPointerUp: endHold,
    onPointerCancel: endHold,
  };
}
