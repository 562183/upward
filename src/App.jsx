import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Nav, Footer, ToastProvider, Loading } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Trails from './pages/Trails.jsx';
import { Hosts, About, AppPage, Contact, Privacy, NotFound } from './pages/Static.jsx';
import { Journal, Article } from './pages/Journal.jsx';
import Login from './pages/Login.jsx';
const TrailPage = lazy(() => import('./pages/TrailPage.jsx'));
const Planner = lazy(() => import('./pages/Planner.jsx'));
const Plans = lazy(() => import('./pages/Plans.jsx'));
const Gear = lazy(() => import('./pages/Gear.jsx'));

function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (hash) { const el = document.getElementById(hash.slice(1)); if (el) { setTimeout(() => el.scrollIntoView(), 50); return; } } window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}
export default function App() {
  const { pathname } = useLocation();
  const app = /^\/(planner\/.|plan\/|s\/|p\/)/.test(pathname);
  useEffect(() => { document.title = 'Upward · Free multi-day hike planner'; }, [pathname]);
  return <ToastProvider>
    <ScrollTop />
    <Nav />
    <main>
      <Suspense fallback={<div className="wrap section"><Loading /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trails" element={<Trails />} />
          <Route path="/trails/:id" element={<TrailPage />} />
          <Route path="/planner" element={<Trails picker />} />
          <Route path="/planner/:trailId" element={<Planner />} />
          <Route path="/plan/:planId" element={<Planner />} />
          <Route path="/s/:code" element={<Planner />} />
          <Route path="/p/:shareId" element={<Planner />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/gear" element={<Gear />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:slug" element={<Article />} />
          <Route path="/hosts" element={<Hosts />} />
          <Route path="/about" element={<About />} />
          <Route path="/app" element={<AppPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
    {!app && <Footer />}
  </ToastProvider>;
}
