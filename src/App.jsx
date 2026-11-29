import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import MealPass from './pages/MealPass';
import { Discover, RestaurantPage } from './pages/Discover';
import Benefits from './pages/Benefits';
import Profile from './pages/Profile';
import { EmptyState, Button } from './components/ui';

function Guard({ children }) {
  const { state } = useApp();
  return state.onboarded ? children : <Navigate to="/welcome" replace />;
}

function NotFound() {
  return (
    <EmptyState emoji="🧭" title="This page took a wrong turn" body="Let’s get you back to food."
      action={<Link to="/"><Button>Go home</Button></Link>} />
  );
}

// HashRouter keeps deep links and page refreshes working on GitHub Pages,
// which has no server-side rewrite to index.html.
export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/welcome" element={<Onboarding />} />
          <Route element={<Guard><Layout /></Guard>}>
            <Route index element={<Home />} />
            <Route path="pass" element={<MealPass />} />
            <Route path="discover" element={<Discover />} />
            <Route path="discover/:id" element={<RestaurantPage />} />
            <Route path="benefits" element={<Benefits />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
