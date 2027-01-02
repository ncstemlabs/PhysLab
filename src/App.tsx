import { useEffect } from 'react';
import { Footer } from './components/layout/Footer';
import { NavBar } from './components/layout/NavBar';
import { ScrollProgress } from './components/layout/ScrollProgress';
import { useRoute } from './lib/router';
import { CircularLabPage } from './modules/circular/CircularLabPage';
import { CollisionsLabPage } from './modules/collisions/CollisionsLabPage';
import { FrictionLabPage } from './modules/friction/FrictionLabPage';
import { GravityLabPage } from './modules/gravity/GravityLabPage';
import { HomePage } from './modules/home/HomePage';
import { InertiaLabPage } from './modules/inertia/InertiaLabPage';
import { MotionLabPage } from './modules/motion/MotionLabPage';
import { ProjectileLabPage } from './modules/projectile/ProjectileLabPage';

export default function App() {
  const path = useRoute();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="app">
      <ScrollProgress />
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('main')?.focus()}
      >
        Skip to content
      </button>
      <NavBar path={path} />
      <main id="main" className="main" tabIndex={-1}>
        <div className="route" key={path}>
          {path === '/' ? <HomePage /> : null}
          {path === '/gravity' ? <GravityLabPage /> : null}
          {path === '/inertia' ? <InertiaLabPage /> : null}
          {path === '/projectile' ? <ProjectileLabPage /> : null}
          {path === '/collisions' ? <CollisionsLabPage /> : null}
          {path === '/friction' ? <FrictionLabPage /> : null}
          {path === '/motion' ? <MotionLabPage /> : null}
          {path === '/circular' ? <CircularLabPage /> : null}
          {path !== '/' &&
          path !== '/gravity' &&
          path !== '/inertia' &&
          path !== '/projectile' &&
          path !== '/collisions' &&
          path !== '/friction' &&
          path !== '/motion' &&
          path !== '/circular' ? (
            <NotFound />
          ) : null}
        </div>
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
        <a className="btn btn--secondary" href="#/projectile">
          Projectile Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--secondary" href="#/collisions">
          Collisions Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--secondary" href="#/friction">
          Friction Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--secondary" href="#/motion">
          Motion Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--secondary" href="#/circular">
          Circular Motion Lab <span aria-hidden="true">→</span>
        </a>
        <a className="btn btn--ghost" href="#/">
          Return home
        </a>
      </div>
    </section>
  );
}
