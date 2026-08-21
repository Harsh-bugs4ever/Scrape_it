import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/layout/Layout';
import LandingPage from './pages/LandingPage';
import ComparePage from './pages/ComparePage';
import CompareResultsPage from './pages/CompareResultsPage';
import TrustPage from './pages/TrustPage';
import TrustResultsPage from './pages/TrustResultsPage';
import ActivityPage from './pages/ActivityPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 60000 },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/compare/:id" element={<CompareResultsPage />} />
              <Route path="/trust" element={<TrustPage />} />
              <Route path="/trust/:id" element={<TrustResultsPage />} />
              <Route path="/activity" element={<ActivityPage />} />
            </Routes>
          </AnimatePresence>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
