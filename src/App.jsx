import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import AppShell from './components/AppShell';

import WelcomePage from './pages/WelcomePage';
import CreateProfilePage from './pages/CreateProfilePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import WorldsMapPage from './pages/WorldsMapPage';
import WorldDetailPage from './pages/WorldDetailPage';
import LessonPage from './pages/LessonPage';
import GamesHubPage from './pages/GamesHubPage';
import GameArenaPage from './pages/GameArenaPage';
import ConversationPage from './pages/ConversationPage';
import ListeningPage from './pages/ListeningPage';
import SpeakingPage from './pages/SpeakingPage';
import VocabularyPage from './pages/VocabularyPage';
import AchievementsPage from './pages/AchievementsPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function HomeGate() {
  const { state } = useGame();
  if (!state.onboarded) {
    return <Navigate to="/welcome" replace />;
  }
  return (
    <AppShell>
      <DashboardPage />
    </AppShell>
  );
}

function ShellRoute({ children }) {
  return <AppShell>{children}</AppShell>;
}

export default function App() {
  return (
    <GameProvider>
      <HashRouter>
        <Routes>
          {/* Standalone Onboarding & Auth Screens */}
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/create-profile" element={<CreateProfilePage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Main Application Screens inside Responsive Game Shell */}
          <Route path="/" element={<HomeGate />} />
          <Route path="/worlds" element={<ShellRoute><WorldsMapPage /></ShellRoute>} />
          <Route path="/worlds/:worldId" element={<ShellRoute><WorldDetailPage /></ShellRoute>} />
          <Route path="/lesson/:worldId/:lessonId" element={<ShellRoute><LessonPage /></ShellRoute>} />
          <Route path="/games" element={<ShellRoute><GamesHubPage /></ShellRoute>} />
          <Route path="/play/:mode" element={<ShellRoute><GameArenaPage /></ShellRoute>} />
          <Route path="/play/:mode/:worldId" element={<ShellRoute><GameArenaPage /></ShellRoute>} />
          <Route path="/conversation" element={<ShellRoute><ConversationPage /></ShellRoute>} />
          <Route path="/conversation/:questId" element={<ShellRoute><ConversationPage /></ShellRoute>} />
          <Route path="/listening" element={<ShellRoute><ListeningPage /></ShellRoute>} />
          <Route path="/speaking" element={<ShellRoute><SpeakingPage /></ShellRoute>} />
          <Route path="/vocabulary" element={<ShellRoute><VocabularyPage /></ShellRoute>} />
          <Route path="/achievements" element={<ShellRoute><AchievementsPage /></ShellRoute>} />
          <Route path="/profile" element={<ShellRoute><ProfilePage /></ShellRoute>} />
          <Route path="/settings" element={<ShellRoute><SettingsPage /></ShellRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </GameProvider>
  );
}
