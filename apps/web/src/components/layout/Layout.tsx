import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { LiquidGlassDefs } from '../ui/LiquidGlassCard';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    // Smooth scrolling is a finish, not a requirement: skip it entirely when
    // the user asks for reduced motion so nothing hijacks their scroll.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.05,
      smoothWheel: true,
      // Native scrolling on touch keeps mobile forms and momentum predictable.
      syncTouch: false,
      // Never intercept scrolling inside overlays or scrollable panes.
      prevent: (node) => node.hasAttribute?.('data-lenis-prevent'),
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Route changes should land at the top instantly, not glide there.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      {/* Owns the shared #glass-blur filter id for every card on the page. */}
      <LiquidGlassDefs />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" style={{ flex: 1, paddingTop: 'var(--header-height)' }}>
        {children}
      </main>
      <Footer />
    </>
  );
}
