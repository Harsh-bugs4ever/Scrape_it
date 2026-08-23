import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  IndianRupee, 
  ArrowUpRight, 
  ShieldCheck, 
  CheckCircle2, 
  Cpu, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import HeroSection from '../components/hero/HeroSection';
import { OrbitalIcon } from '../components/ui/OrbitalIcon';
import { fadeUp, stagger } from '../components/ui/kit';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <motion.div className="landing" initial="initial" animate="animate" variants={stagger}>
      {/* Hero Section */}
      <HeroSection />

      {/* ─── 1. Feature Cards Section ─── */}
      <section className="features-section">
        {/* Ambient background glow for section */}
        <div className="section-ambient-glow section-ambient-glow--cyan" />

        <div className="container">
          <motion.div className="features-header" variants={fadeUp}>
            <span className="section-badge">
              <Sparkles size={13} className="section-badge__icon" />
              Core Capabilities
            </span>
            <h2 className="section-title">
              Engineered for <span className="title-gradient">Instant Market Clarity</span>
            </h2>
            <p className="section-subtitle">
              High-performance scraping and intelligence engines working in unison to uncover the real value behind every product.
            </p>
          </motion.div>

          <motion.div className="features-grid" variants={stagger}>
            {/* Card 1: Price Comparison (Cyan) */}
            <motion.div 
              className="premium-card premium-card--cyan" 
              variants={fadeUp}
              onClick={() => navigate('/compare')}
            >
              <div className="card-ambient-aura" />
              
              <div className="card-top-row">
                <OrbitalIcon 
                  theme="cyan" 
                  icon={<IndianRupee size={22} strokeWidth={2.4} />}
                  accentIcon={<ArrowUpRight size={13} strokeWidth={2.6} />}
                />
                <span className="card-pill card-pill--cyan">Multi-Store</span>
              </div>

              <div className="card-body">
                <h3 className="card-title">Price Comparison</h3>
                <p className="card-desc">
                  Pick a market, name a product. The agent scrapes every retailer reachable in
                  that country and ranks the real local prices.
                </p>

                <ul className="card-bullet-list">
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>5 countries, retailer coverage per market</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>Live scraping via Bright Data residential routes</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>Accessory filtering, then best-price ranking</span>
                  </li>
                </ul>
              </div>

              <div className="card-footer-action">
                <span>Explore Comparison</span>
                <ArrowRight size={14} className="card-footer-arrow" />
              </div>
            </motion.div>

            {/* Card 2: Seller Trust Analysis (Emerald) */}
            <motion.div 
              className="premium-card premium-card--emerald" 
              variants={fadeUp}
              onClick={() => navigate('/trust')}
            >
              <div className="card-ambient-aura" />
              
              <div className="card-top-row">
                <OrbitalIcon 
                  theme="emerald" 
                  icon={<ShieldCheck size={22} strokeWidth={2.4} />}
                  accentIcon={<CheckCircle2 size={13} strokeWidth={2.6} />}
                />
                <span className="card-pill card-pill--emerald">Trust Engine</span>
              </div>

              <div className="card-body">
                <h3 className="card-title">Seller Trust Analysis</h3>
                <p className="card-desc">
                  Check seller or product trustworthiness with evidence-based analysis.
                  Sentiment analysis + fake review detection = transparent trust score.
                </p>

                <ul className="card-bullet-list">
                  <li>
                    <span className="bullet-arrow bullet-arrow--emerald">→</span>
                    <span>Review sentiment classification</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--emerald">→</span>
                    <span>Repetitive/fake review detection</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--emerald">→</span>
                    <span>Deterministic 0–100 trust score</span>
                  </li>
                </ul>
              </div>

              <div className="card-footer-action">
                <span>Analyze Authenticity</span>
                <ArrowRight size={14} className="card-footer-arrow" />
              </div>
            </motion.div>

            {/* Card 3: AI Agent Orchestration (Purple) */}
            <motion.div 
              className="premium-card premium-card--purple" 
              variants={fadeUp}
              onClick={() => navigate('/activity')}
            >
              <div className="card-ambient-aura" />
              
              <div className="card-top-row">
                <OrbitalIcon 
                  theme="purple" 
                  icon={<Cpu size={22} strokeWidth={2.4} />}
                  accentIcon={<Sparkles size={13} strokeWidth={2.6} />}
                />
                <span className="card-pill card-pill--purple">Autonomous</span>
              </div>

              <div className="card-body">
                <h3 className="card-title">AI Agent Orchestration</h3>
                <p className="card-desc">
                  A natural language interface powered by an AI agent that understands your intent,
                  selects the right tools, and orchestrates the data pipeline.
                </p>

                <ul className="card-bullet-list">
                  <li>
                    <span className="bullet-arrow bullet-arrow--purple">→</span>
                    <span>Intent classification &amp; parameter parsing</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--purple">→</span>
                    <span>Automatic platform selection</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--purple">→</span>
                    <span>Bright Data capability routing</span>
                  </li>
                </ul>
              </div>

              <div className="card-footer-action">
                <span>View Activity Stream</span>
                <ArrowRight size={14} className="card-footer-arrow" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
