import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { Overview } from './pages/Overview';
import { Recovery } from './pages/Recovery';
import { Transactions } from './pages/Transactions';
import { Insights } from './pages/Insights';
import { RecoverySimulationProvider } from './context/RecoverySimulationContext';

function App() {
  return (
    <RecoverySimulationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="recovery" element={<Recovery />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="insights" element={<Insights />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RecoverySimulationProvider>
  );
}

export default App;
