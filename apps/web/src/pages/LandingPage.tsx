import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  IndianRupee, 
  ArrowUpRight, 
  ShieldCheck, 
  CheckCircle2, 
  Cpu, 
  Sparkles,
  Bot,
  Search,
  Lock,
  ArrowRight,
  Zap,
  Activity,
  Layers
} from 'lucide-react';
import HeroSection from '../components/hero/HeroSection';
import { OrbitalIcon } from '../components/ui/OrbitalIcon';
import './LandingPage.css';

const stagger = {
  animate: { transition: { staggerChildren: 0.12 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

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
                  Search any product name. Our AI agent automatically searches Amazon, Flipkart &amp; Myntra,
                  matches products intelligently, and finds the lowest price.
                </p>

                <ul className="card-bullet-list">
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>AI-powered product matching</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>Real-time web scraping via Bright Data</span>
                  </li>
                  <li>
                    <span className="bullet-arrow bullet-arrow--cyan">→</span>
                    <span>Automatic best-price recommendation</span>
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

      {/* ─── 2. Microservice Architecture Section ─── */}
      <section className="arch-section">
        {/* Ambient background glow */}
        <div className="section-ambient-glow section-ambient-glow--purple" />

        <div className="container">
          <motion.div className="arch-header" variants={fadeUp}>
            <span className="section-badge section-badge--purple">
              <Layers size={13} className="section-badge__icon" />
              System Design
            </span>
            <h2 className="section-title">
              Microservice <span className="title-gradient title-gradient--purple">Architecture</span>
            </h2>
            <p className="section-subtitle">
              Clean separation of concerns with independently deployable, specialized microservices communicating via low-latency HTTP contracts.
            </p>
          </motion.div>

          {/* Architecture Pipeline Flow Container */}
          <div className="arch-pipeline-container">
            {/* Flow Connecting Line */}
            <div className="arch-pipeline-track">
              <div className="arch-pipeline-pulse" />
            </div>

            <motion.div className="arch-grid" variants={stagger}>
              {/* Service 1: Agent Orchestrator (Blue/Cyan) */}
              <motion.div className="service-card service-card--cyan" variants={fadeUp}>
                <div className="service-card__left">
                  <OrbitalIcon 
                    theme="cyan" 
                    size="large"
                    icon={<Bot size={26} strokeWidth={2.2} />}
                    accentIcon={<Zap size={14} strokeWidth={2.5} />}
                  />
                </div>
                <div className="service-card__right">
                  <div className="service-card__meta">
                    <span className="service-tag service-tag--cyan">Decision Layer</span>
                    <span className="service-status">
                      <span className="service-status__dot service-status__dot--cyan" />
                      Active Dispatcher
                    </span>
                  </div>
                  <h4 className="service-card__name">Agent Orchestrator</h4>
                  <p className="service-card__role">AI decision-making layer</p>
                  <p className="service-card__desc">
                    Evaluates user intent, plans task execution steps, coordinates multi-source scrapers, and formats comparative intelligence.
                  </p>
                </div>
              </motion.div>

              {/* Service 2: Price Comparison (Emerald/Teal) */}
              <motion.div className="service-card service-card--emerald" variants={fadeUp}>
                <div className="service-card__left">
                  <OrbitalIcon 
                    theme="emerald" 
                    size="large"
                    icon={<Search size={24} strokeWidth={2.2} />}
                    accentIcon={<IndianRupee size={13} strokeWidth={2.6} />}
                  />
                </div>
                <div className="service-card__right">
                  <div className="service-card__meta">
                    <span className="service-tag service-tag--emerald">Scraper Cluster</span>
                    <span className="service-status">
                      <span className="service-status__dot service-status__dot--emerald" />
                      Concurrent Crawl
                    </span>
                  </div>
                  <h4 className="service-card__name">Price Comparison</h4>
                  <p className="service-card__role">Multi-platform price search</p>
                  <p className="service-card__desc">
                    Executes parallel targeted searches across Amazon, Flipkart &amp; Myntra, normalizing variants, currency, and availability.
                  </p>
                </div>
              </motion.div>

              {/* Service 3: Authenticity Service (Purple/Violet) */}
              <motion.div className="service-card service-card--purple" variants={fadeUp}>
                <div className="service-card__left">
                  <OrbitalIcon 
                    theme="purple" 
                    size="large"
                    icon={<ShieldCheck size={26} strokeWidth={2.2} />}
                    accentIcon={<Lock size={13} strokeWidth={2.5} />}
                  />
                </div>
                <div className="service-card__right">
                  <div className="service-card__meta">
                    <span className="service-tag service-tag--purple">Trust Pipeline</span>
                    <span className="service-status">
                      <span className="service-status__dot service-status__dot--purple" />
                      NLP Verification
                    </span>
                  </div>
                  <h4 className="service-card__name">Authenticity Service</h4>
                  <p className="service-card__role">Trust analysis pipeline</p>
                  <p className="service-card__desc">
                    Processes customer reviews using sentiment classification, repetitive pattern detection, and mathematical trust scoring.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
