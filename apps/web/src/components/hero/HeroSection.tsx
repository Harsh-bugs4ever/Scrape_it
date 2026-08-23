import { motion, useInView } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./HeroSection.css";

/* ─── WordsPullUp ─── */
interface WordsPullUpProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

const WordsPullUp = ({
  text,
  className = "",
  style,
}: WordsPullUpProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const words = text.split(" ");

  return (
    <div
      ref={ref}
      className={className}
      style={{ display: "inline-flex", flexWrap: "wrap", ...style }}
    >
      {words.map((word, i) => {
        const isLast = i === words.length - 1;
        return (
          <motion.span
            key={i}
            initial={{ y: 24, opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : {}}
            transition={{
              duration: 0.6,
              delay: i * 0.07,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              display: "inline-block",
              position: "relative",
              marginRight: isLast ? 0 : "0.25em",
            }}
          >
            {word}
          </motion.span>
        );
      })}
    </div>
  );
};

/* ─── Hero ─── */
export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="scrape-hero">
      <div className="scrape-hero__card">
        {/* Background image — tech flatlay */}
        <div className="scrape-hero__bg-wrap">
          <img
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1920&q=80&auto=format"
            alt="Tech gadgets and products flatlay"
            className="scrape-hero__bg-img"
            loading="eager"
          />
        </div>

        {/* Dark overlays */}
        <div className="scrape-hero__overlay-gradient" />
        <div className="scrape-hero__overlay-radial" />
        <div className="scrape-hero__dots" />

        {/* Content */}
        <div className="scrape-hero__content">
          <div className="scrape-hero__grid">
            {/* Left — big headline */}
            <div className="scrape-hero__headline">
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="scrape-hero__badge">
                  <Zap className="scrape-hero__badge-icon" />
                  Live in 5 countries
                </span>
              </motion.div>

              <h1 className="scrape-hero__title">
                <WordsPullUp text="ScrapeIT" />
              </h1>

              <motion.p
                className="scrape-hero__subtitle"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                Cross-border price intelligence
              </motion.p>
            </div>

            {/* Right — description, CTA, logos */}
            <div className="scrape-hero__info">
              <motion.p
                className="scrape-hero__desc"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                Choose a country and ScrapeIT scrapes every retailer it can
                reach there — live, through a residential route inside that
                market — then ranks the real prices a local shopper sees.
              </motion.p>

              <motion.div
                className="scrape-hero__actions"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Cyan CTA */}
                <button
                  className="scrape-hero__cta"
                  onClick={() => navigate("/compare")}
                >
                  Start Comparing
                  <span className="scrape-hero__cta-icon">
                    <ArrowRight size={16} />
                  </span>
                </button>

                {/* Platform logos pill */}
                <div className="scrape-hero__platforms">
                  <span className="scrape-hero__platforms-label">Markets:</span>
                  <div className="scrape-hero__logos">
                    <span className="scrape-hero__logo-text">🇮🇳 India</span>
                    <span className="scrape-hero__logo-divider">·</span>
                    <span className="scrape-hero__logo-text">🇺🇸 US</span>
                    <span className="scrape-hero__logo-divider">·</span>
                    <span className="scrape-hero__logo-text">🇬🇧 UK</span>
                    <span className="scrape-hero__logo-divider">·</span>
                    <span className="scrape-hero__logo-text">🇩🇪 DE</span>
                    <span className="scrape-hero__logo-divider">·</span>
                    <span className="scrape-hero__logo-text">🇦🇪 UAE</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
