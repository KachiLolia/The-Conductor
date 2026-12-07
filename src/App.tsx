import { ExperienceCanvas } from './components/Experience/ExperienceCanvas';
import { ScrollTrack } from './components/Experience/ScrollTrack';
import { AudioController } from './components/Audio/AudioController';
import { GreyboxControls } from './components/UI/GreyboxControls';

export function App() {
  return (
    <main className="experience-shell">
      <AudioController />
      <ExperienceCanvas />
      <ScrollTrack />
      <GreyboxControls />
    </main>
  );
}

export default App;
