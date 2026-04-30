import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { HomePage } from '@/pages/HomePage';
import { EnrollPage } from '@/pages/EnrollPage';
import { AuthPage } from '@/pages/AuthPage';
import { StatusPage } from '@/pages/StatusPage';

function App() {
  return (
    <BrowserRouter>
      <PageShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/enroll" element={<EnrollPage />} />
          <Route path="/authenticate" element={<AuthPage />} />
          <Route path="/status" element={<StatusPage />} />
        </Routes>
      </PageShell>
    </BrowserRouter>
  );
}

export default App;
