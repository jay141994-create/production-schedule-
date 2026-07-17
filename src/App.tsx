import { Route, Routes } from 'react-router-dom';
import Nav from './components/Nav';
import EntryForm from './pages/EntryForm';
import ProductionSchedule from './pages/ProductionSchedule';
import WeeklySchedule from './pages/WeeklySchedule';
import DailyEntry from './pages/DailyEntry';

export default function App() {
  return (
    <div className="flex h-screen flex-col">
      <Nav />
      <main className="min-h-0 flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<EntryForm />} />
          <Route path="/schedule" element={<ProductionSchedule />} />
          <Route path="/weekly" element={<WeeklySchedule />} />
          <Route path="/daily" element={<DailyEntry />} />
        </Routes>
      </main>
    </div>
  );
}
