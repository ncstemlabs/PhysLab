import { useEffect } from 'react';
import { Footer } from './components/layout/Footer';
import { NavBar } from './components/layout/NavBar';
import { useRoute } from './lib/router';
import { GravityLabPage } from './modules/gravity/GravityLabPage';
import { HomePage } from './modules/home/HomePage';
import { InertiaLabPage } from './modules/inertia/InertiaLabPage';

export default function App() {
  const path = useRoute();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="app">
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('main')?.focus()}
      >
        Skip to content
      </button>
      <NavBar path={path} />
      <main id="main" className="main" tabIndex={-1}>
        {path === '/' ? <HomePage /> : null}
        {path === '/gravity' ? <GravityLabPage /> : null}
        {path === '/inertia' ? <InertiaLabPage /> : null}
        {path !== '/' && path !== '/gravity' && path !== '/inertia' ? <NotFound /> : null}
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <section className="container notfound">
      <p className="notfound__code" aria-hidden="true">
        404
      </p>
      <p className="eyebrow">Error 404</p>
      <h1>This experiment does not exist.</h1>
      <p>The address you opened is not part of PHYS//LAB yet. These labs are open now:</p>
      <div className="notfound__actions">
        <a className="btn btn--primary" href="#/gravity">
          Gravity Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--secondary" href="#/inertia">
          Inertia Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--ghost" href="#/">
          Return home
        </a>
      </div>
    </section>
  );
}
