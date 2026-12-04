import { lazy, Suspense, useEffect } from 'react';
import { useGame, initSession } from './state/store';
import { TitleScreen } from './screens/Title';
import { HubScreen } from './screens/Hub';
import { MissionScreen } from './screens/Mission';
import { StoreSheet } from './screens/Store';
import { PullReveal } from './components/Shards';
import { Toasts } from './components/Toasts';
import { MemoryHint } from './components/MemoryHint';
import { DebugPanel } from './screens/Debug';

const CinematicScreen = lazy(() => import('./screens/Cinematic').then((m) => ({ default: m.CinematicScreen })));
const MemoryWall = lazy(() => import('./screens/MemoryWall').then((m) => ({ default: m.MemoryWall })));
const SafeHouse = lazy(() => import('./screens/SafeHouse').then((m) => ({ default: m.SafeHouse })));
const Speakeasy = lazy(() => import('./screens/Speakeasy').then((m) => ({ default: m.Speakeasy })));
const PhoneScreen = lazy(() => import('./screens/Phone').then((m) => ({ default: m.PhoneScreen })));
const EndCard = lazy(() => import('./screens/EndCard').then((m) => ({ default: m.EndCard })));

export default function App() {
  const screen = useGame((s) => s.screen);
  useEffect(() => { initSession(); }, []);
  return (
    <div className="stage">
      <Suspense fallback={null}>
        {screen === 'title' && <TitleScreen />}
        {screen === 'cinematic' && <CinematicScreen />}
        {screen === 'hub' && <HubScreen />}
        {screen === 'mission' && <MissionScreen />}
        {screen === 'wall' && <MemoryWall />}
        {screen === 'safehouse' && <SafeHouse />}
        {screen === 'speakeasy' && <Speakeasy />}
        {screen === 'phone' && <PhoneScreen />}
        {screen === 'endcard' && <EndCard />}
      </Suspense>
      <PullReveal />
      <StoreSheet />
      <MemoryHint />
      <Toasts />
      <DebugPanel />
      <div className="landscape-block">Turn your phone upright to keep playing.</div>
    </div>
  );
}
