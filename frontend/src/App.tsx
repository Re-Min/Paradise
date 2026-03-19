import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ParadiseChat } from './components/ParadiseChat';
import { Dashboard } from './pages/Dashboard';
import { MonitorDetail } from './pages/MonitorDetail';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ParadiseChat />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/monitor/:id" element={<MonitorDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
