import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { searchComparison } from '../services/api';
import './ComparePage.css';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function ComparePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (q: string) => searchComparison(q),
    onSuccess: (data) => {
      navigate(`/compare/${data.comparisonId}`, { state: { result: data } });
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      mutation.mutate(query.trim());
    }
  };

  const suggestions = [
    'iPhone 17 Pro 256GB',
    'Samsung Galaxy S25 Ultra',
    'Sony WH-1000XM5',
    'MacBook Air M3',
  ];

  return (
    <motion.div className="compare-page" initial="initial" animate="animate">
      <div className="container container-narrow">
        <motion.div className="compare-header" variants={fadeUp}>
          <h1 className="heading-2">Compare Prices</h1>
          <p className="text-muted">
            Enter a product name and we'll find the best price across Amazon, Flipkart & Myntra.
          </p>
        </motion.div>

        <motion.form className="search-form" onSubmit={handleSearch} variants={fadeUp}>
          <div className="search-input-wrapper">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              className="input search-input"
              placeholder="Search for any product..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={mutation.isPending}
              autoFocus
            />
            <button
              type="submit"
              className="btn btn-primary search-btn"
              disabled={mutation.isPending || query.trim().length < 2}
            >
              {mutation.isPending ? 'Searching...' : 'Compare'}
            </button>
          </div>
        </motion.form>

        {/* Loading state */}
        {mutation.isPending && (
          <motion.div
            className="loading-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="loading-card card">
              <div className="loading-spinner" />
              <h3 className="heading-4">AI Agent Working...</h3>
              <p className="text-muted text-sm">
                Searching across platforms, matching products, and comparing prices.
              </p>
              <div className="loading-steps">
                <div className="loading-step active">
                  <span className="step-dot" />
                  Interpreting search query
                </div>
                <div className="loading-step">
                  <span className="step-dot" />
                  Scraping Amazon, Flipkart, Myntra
                </div>
                <div className="loading-step">
                  <span className="step-dot" />
                  Matching products
                </div>
                <div className="loading-step">
                  <span className="step-dot" />
                  Finding best price
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Error state */}
        {mutation.isError && (
          <motion.div className="error-state card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3 className="heading-4" style={{ color: 'var(--color-danger)' }}>Search Failed</h3>
            <p className="text-muted text-sm">
              {(mutation.error as Error)?.message || 'Unable to complete the search. Please try again.'}
            </p>
            <button className="btn btn-secondary" onClick={() => mutation.reset()}>
              Try Again
            </button>
          </motion.div>
        )}

        {/* Suggestions */}
        {!mutation.isPending && !mutation.isError && (
          <motion.div className="suggestions" variants={fadeUp}>
            <p className="text-xs text-muted" style={{ marginBottom: '10px' }}>Try searching for:</p>
            <div className="suggestion-chips">
              {suggestions.map((s) => (
                <button
                  key={s}
                  className="btn btn-ghost suggestion-chip"
                  onClick={() => { setQuery(s); mutation.mutate(s); }}
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
