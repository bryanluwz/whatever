import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { AppLayout } from './components/AppLayout';
import { ColorMemoryPage } from './features/ColorMemory/ColorMemoryPage';
import { SoundMemoryPage } from './features/SoundMemory/SoundMemoryPage';
import { TicTacNoePage } from './features/TicTacNoe/TicTacNoePage';

const App = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path='color-memory' element={<ColorMemoryPage />} />
        <Route path='sound-memory' element={<SoundMemoryPage />} />
        <Route path='tic-tac-noe' element={<TicTacNoePage />} />
      </Route>

      <Route path='*' element={<Navigate to='/color-memory' replace />} />
    </Routes>
  );
};

export default App;
