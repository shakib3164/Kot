import './styles/theme.css';
import { useEffect } from 'react';
import { MatchSummaryModal, RoundEndModal } from './features/summary';
import { HowToPlayModal, TutorialModal } from './features/tutorial';
import { ClassroomPage } from './pages/ClassroomPage';
import { LandingPage } from './pages/LandingPage';
import { WaitingRoomPage } from './pages/WaitingRoomPage';
import { getSocket } from './services/socket/socketClient';
import { useGameStore } from './stores/gameStore';
import { useUiStore } from './stores/uiStore';

export function App() {
  const lang = useUiStore((s) => s.lang);
  const room = useGameStore((s) => s.room);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    getSocket();
  }, []);

  let view = <LandingPage />;
  if (room?.phase === 'WAITING') {
    view = <WaitingRoomPage />;
  } else if (room?.phase === 'IN_MATCH' || room?.phase === 'MATCH_END') {
    view = <ClassroomPage />;
  }

  return (
    <div className="h-full w-full">
      {view}
      <TutorialModal />
      <HowToPlayModal />
      <RoundEndModal />
      <MatchSummaryModal />
    </div>
  );
}
