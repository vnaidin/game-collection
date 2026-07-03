import { Navigate, Route, Routes } from 'react-router-dom';
import GalleryPage from '@/routes/GalleryPage';
import GamePage from '@/routes/GamePage';
import LanguageLayout from '@/routes/LanguageLayout';
import { DEFAULT_LANGUAGE } from '@/settings/languages';

function App() {
  return (
    <Routes>
      <Route path=":lng" element={<LanguageLayout />}>
        <Route index element={<GalleryPage />} />
        <Route path=":gameId" element={<GamePage />} />
      </Route>
      <Route path="/" element={<Navigate to={`/${DEFAULT_LANGUAGE}`} replace />} />
      <Route path="*" element={<Navigate to={`/${DEFAULT_LANGUAGE}`} replace />} />
    </Routes>
  );
}

export default App;
