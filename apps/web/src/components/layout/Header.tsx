import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Header.css';

const NAV_ITEMS = [
  { path: '/compare', label: 'Compare Prices' },
  { path: '/trust', label: 'Trust Analysis' },
  { path: '/activity', label: 'Scraper Activity' },
  { path: '/docs', label: 'Docs' },
];

export default function Header() {
  const location = useLocation();

  /* The bar starts invisible over the hero and materializes as glass on
     scroll. Lenis drives native scroll, so a passive scroll listener sees
     it without needing a Lenis subscription. */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      className={`header${scrolled ? ' header--scrolled' : ''}`}
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="header-inner container">
        <Link to="/" className="header-logo" aria-label="ScrapeIT home">
          <img src="/images/scrapeit-logo.jpg" alt="" className="logo-img" />
          <span className="logo-text">ScrapeIT</span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link${active ? ' nav-link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="nav-link__indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
}
