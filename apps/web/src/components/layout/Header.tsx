import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Header.css';

export default function Header() {
  const location = useLocation();

  const navItems = [
    { path: '/compare', label: 'Compare Prices' },
    { path: '/trust', label: 'Trust Analysis' },
    { path: '/activity', label: 'Scraper Activity' },
  ];

  return (
    <motion.header
      className="header"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="header-inner container">
        <Link to="/" className="header-logo">
          <img src="/images/scrapeit-logo.jpg" alt="ScrapeIT" className="logo-img" />
          <span className="logo-text">ScrapeIT</span>
        </Link>

        <nav className="header-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname.startsWith(item.path) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </motion.header>
  );
}
