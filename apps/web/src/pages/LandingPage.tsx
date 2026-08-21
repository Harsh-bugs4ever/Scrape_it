import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './LandingPage.css';

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <motion.div className="landing" initial="initial" animate="animate" variants={stagger}>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <motion.div className="hero-badge" variants={fadeUp}>
            <span className="badge badge-neutral">Powered by Bright Data + AI</span>
          </motion.div>

          <motion.h1 className="hero-title heading-1" variants={fadeUp}>
            Product Intelligence,
            <br />
            <span className="gradient-text">Reimagined.</span>
          </motion.h1>

          <motion.p className="hero-subtitle" variants={fadeUp}>
            Compare prices across Amazon, Flipkart & Myntra in seconds.
            <br />
            Analyze seller trustworthiness with AI-powered review analysis.
          </motion.p>

          <motion.div className="hero-actions" variants={fadeUp}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/compare')}>
              Compare Prices
              <span className="btn-arrow">→</span>
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/trust')}>
              Analyze Trust
            </button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <motion.div className="features-grid" variants={stagger}>
            <motion.div className="feature-card card" variants={fadeUp}>
              <div className="feature-icon price-icon">₹</div>
              <h3 className="heading-4">Price Comparison</h3>
              <p className="text-muted text-sm">
                Search any product name. Our AI agent automatically searches Amazon, Flipkart & Myntra,
                matches products intelligently, and finds the lowest price.
              </p>
              <ul className="feature-list">
                <li>AI-powered product matching</li>
                <li>Real-time web scraping via Bright Data</li>
                <li>Automatic best-price recommendation</li>
              </ul>
            </motion.div>

            <motion.div className="feature-card card" variants={fadeUp}>
              <div className="feature-icon trust-icon">✓</div>
              <h3 className="heading-4">Seller Trust Analysis</h3>
              <p className="text-muted text-sm">
                Check seller or product trustworthiness with evidence-based analysis.
                Sentiment analysis + fake review detection = transparent trust score.
              </p>
              <ul className="feature-list">
                <li>Review sentiment classification</li>
                <li>Repetitive/fake review detection</li>
                <li>Deterministic 0–100 trust score</li>
              </ul>
            </motion.div>

            <motion.div className="feature-card card" variants={fadeUp}>
              <div className="feature-icon agent-icon">◇</div>
              <h3 className="heading-4">AI Agent Orchestration</h3>
              <p className="text-muted text-sm">
                A natural language interface powered by an AI agent that understands your intent,
                selects the right tools, and orchestrates the data pipeline.
              </p>
              <ul className="feature-list">
                <li>Intent classification</li>
                <li>Automatic platform selection</li>
                <li>Bright Data capability routing</li>
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="arch-section">
        <div className="container container-narrow">
          <motion.div variants={fadeUp}>
            <h2 className="heading-2" style={{ textAlign: 'center', marginBottom: '16px' }}>
              Microservice Architecture
            </h2>
            <p className="text-muted" style={{ textAlign: 'center', marginBottom: '40px' }}>
              Clean separation of concerns with independently deployable services.
            </p>
          </motion.div>
          <motion.div className="arch-cards" variants={stagger}>
            {[
              { name: 'Agent Orchestrator', port: '3001', desc: 'AI decision-making layer' },
              { name: 'Price Comparison', port: '3002', desc: 'Multi-platform price search' },
              { name: 'Authenticity Service', port: '3003', desc: 'Trust analysis pipeline' },
            ].map((svc) => (
              <motion.div key={svc.name} className="arch-card glass-card" variants={fadeUp}>
                <span className="arch-port text-mono text-xs">{`:${svc.port}`}</span>
                <h4 className="heading-4">{svc.name}</h4>
                <p className="text-muted text-sm">{svc.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
