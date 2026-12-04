import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Droplets, ShieldCheck } from 'lucide-react';

function FoundationPlaceholder() {
  return (
    <main className="min-h-screen bg-light-surface flex items-center justify-center p-page-margin">
      <section className="max-w-lg w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm space-y-gutter-md">
        <div className="flex items-center gap-gutter-sm text-light-primary">
          <div className="w-10 h-10 rounded bg-brand-navy text-light-on-primary flex items-center justify-center">
            <Droplets className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h1 className="font-headline text-headline-sm text-light-primary">TankSathi</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Biratnagar, Nepal
            </p>
          </div>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Phase 1 foundation initialized with React, Vite, Tailwind CSS, React Router, and Lucide React.
        </p>
        <div className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
          <ShieldCheck className="w-4 h-4" />
          <span>Design System Ready</span>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<FoundationPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
