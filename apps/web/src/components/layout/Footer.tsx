import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/images/scrapeit-logo.jpg" alt="" className="footer-logo" />
          <div className="stack-2">
            <span className="footer-name">ScrapeIT</span>
            <span className="text-xs text-dim">AI-powered product intelligence</span>
          </div>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <Link to="/compare">Compare Prices</Link>
          <Link to="/trust">Trust Analysis</Link>
          <Link to="/activity">Scraper Activity</Link>
          <Link to="/docs">Documentation</Link>
        </nav>
      </div>

      <div className="container footer-base">
        <p className="text-xs text-dim">
          Built for the Bright Data “Into the Scrape-Verse” hackathon.
        </p>
      </div>
    </footer>
  );
}
