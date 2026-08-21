import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { analyzeSeller, analyzeProduct } from '../services/api';
import './TrustPage.css';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function TrustPage() {
  const [mode, setMode] = useState<'seller' | 'product'>('seller');
  const [sellerName, setSellerName] = useState('');
  const [productUrl, setProductUrl] = useState('');
  const navigate = useNavigate();

  const sellerMutation = useMutation({
    mutationFn: (name: string) => analyzeSeller(name),
    onSuccess: (data) => navigate(`/trust/${data.analysisId}`, { state: { result: data } }),
  });

  const productMutation = useMutation({
    mutationFn: (url: string) => analyzeProduct(url),
    onSuccess: (data) => navigate(`/trust/${data.analysisId}`, { state: { result: data } }),
  });

  const isLoading = sellerMutation.isPending || productMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'seller' && sellerName.trim()) {
      sellerMutation.mutate(sellerName.trim());
    } else if (mode === 'product' && productUrl.trim()) {
      productMutation.mutate(productUrl.trim());
    }
  };

  return (
    <motion.div className="trust-page" initial="initial" animate="animate">
      <div className="container container-narrow">
        <motion.div className="trust-header" variants={fadeUp}>
          <h1 className="heading-2">Trust Analysis</h1>
          <p className="text-muted">
            Analyze seller or product trustworthiness with evidence-based review analysis.
          </p>
        </motion.div>

        <motion.div className="mode-toggle" variants={fadeUp}>
          <button
            className={`mode-btn ${mode === 'seller' ? 'active' : ''}`}
            onClick={() => setMode('seller')}
          >
            Search Seller
          </button>
          <button
            className={`mode-btn ${mode === 'product' ? 'active' : ''}`}
            onClick={() => setMode('product')}
          >
            Analyze Product URL
          </button>
        </motion.div>

        <motion.form className="trust-form" onSubmit={handleSubmit} variants={fadeUp}>
          {mode === 'seller' ? (
            <input
              type="text"
              className="input"
              placeholder="Enter seller name (e.g., RetailNet, Appario Retail)"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          ) : (
            <input
              type="text"
              className="input"
              placeholder="Enter product listing URL from Amazon, Flipkart, or Myntra"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          )}
          <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ width: '100%', marginTop: '12px' }}>
            {isLoading ? 'Analyzing...' : 'Analyze Trust'}
          </button>
        </motion.form>

        {isLoading && (
          <motion.div className="loading-card card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginTop: '24px' }}>
            <div className="loading-spinner" />
            <h3 className="heading-4">Analyzing Trust Signals...</h3>
            <p className="text-muted text-sm">Collecting reviews → Sentiment analysis → Repetition detection → Score calculation</p>
          </motion.div>
        )}

        {(sellerMutation.isError || productMutation.isError) && (
          <div className="card" style={{ textAlign: 'center', marginTop: '24px' }}>
            <h3 className="heading-4" style={{ color: 'var(--color-danger)' }}>Analysis Failed</h3>
            <p className="text-muted text-sm" style={{ margin: '8px 0 16px' }}>Please try again.</p>
            <button className="btn btn-secondary" onClick={() => { sellerMutation.reset(); productMutation.reset(); }}>
              Retry
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
