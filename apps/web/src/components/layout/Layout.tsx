import { useEffect, ReactNode } from 'react';
import Lenis from 'lenis';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return (
    <>
      <Header />
      <main style={{ flex: 1, paddingTop: '72px' }}>{children}</main>
      <Footer />
    </>
  );
}
