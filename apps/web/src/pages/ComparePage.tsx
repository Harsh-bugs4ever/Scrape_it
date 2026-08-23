import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { Globe } from 'lucide-react';
import { searchComparison } from '../services/api';
import {
  AgentTrace,
  Chips,
  CountrySelect,
  describeError,
  ErrorState,
  fadeUp,
  PageHeader,
  PageShell,
  SearchField,
} from '../components/ui/kit';
import { DEFAULT_COUNTRY, getCountry } from '../lib/platforms';

const SUGGESTIONS = [
  'Sony WH-1000XM5',
  'iPhone 15 Pro 256GB',
  'Samsung Galaxy S24 Ultra',
  'MacBook Air M3',
];

export default function ComparePage() {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const navigate = useNavigate();

  const selected = getCountry(country);

  const mutation = useMutation({
    mutationFn: (q: string) => searchComparison(q, country),
    onSuccess: (data) => {
      navigate(`/compare/${data.comparisonId}`, { state: { result: data } });
    },
  });

  const run = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length >= 2) mutation.mutate(trimmed);
  };

  /* The trace mirrors the retailers actually being scraped for the chosen
     country, so what is on screen matches the work being done. */
  const pipelineSteps = [
    'Understanding your product',
    `Opening a residential route into ${selected.label}`,
    ...selected.providers.map((p) => `Scraping ${p}`),
    'Filtering accessories and near-matches',
    `Ranking prices in ${selected.currency}`,
  ];

  return (
    <PageShell narrow>
      <div className="stack-8">
        <PageHeader
          eyebrow="Price comparison"
          eyebrowIcon={<Globe size={12} strokeWidth={2.6} />}
          title="Compare prices, country by country"
          subtitle="Pick a market and we scrape every retailer we can reach there — live, through a residential route inside that country — then rank the results in local currency."
        />

        <motion.div className="stack-4" variants={fadeUp}>
          <div className="stack-3">
            <span className="caption">Search in</span>
            <CountrySelect value={country} onChange={setCountry} disabled={mutation.isPending} />
            <p className="text-xs text-dim">
              {selected.providers.length} retailer{selected.providers.length > 1 ? 's' : ''} reachable
              in {selected.label}: {selected.providers.join(', ')}.
            </p>
          </div>

          <SearchField
            label="What are you shopping for?"
            placeholder="e.g. Sony WH-1000XM5 wireless headphones"
            value={query}
            onChange={setQuery}
            onSubmit={() => run(query)}
            loading={mutation.isPending}
            disabled={query.trim().length < 2}
            submitLabel="Compare"
            loadingLabel="Comparing…"
            autoFocus
          />
        </motion.div>

        <AnimatePresence mode="wait">
          {mutation.isPending && (
            <motion.div key="trace" variants={fadeUp} initial="initial" animate="animate" exit="exit">
              <AgentTrace title={`agent · ${selected.label.toLowerCase()}`} steps={pipelineSteps} />
            </motion.div>
          )}

          {mutation.isError && (
            <motion.div key="error" initial="initial" animate="animate" exit="exit">
              <ErrorState
                title="Comparison failed"
                description={describeError(mutation.error).message}
                detail={describeError(mutation.error).detail}
                onRetry={() => (query.trim().length >= 2 ? run(query) : mutation.reset())}
                retryLabel="Retry comparison"
                secondaryAction={
                  <button type="button" className="btn btn-secondary" onClick={() => mutation.reset()}>
                    Start over
                  </button>
                }
              />
            </motion.div>
          )}

          {!mutation.isPending && !mutation.isError && (
            <motion.div key="suggestions" variants={fadeUp} initial="initial" animate="animate" exit="exit">
              <Chips
                label="Try one of these"
                items={SUGGESTIONS}
                onPick={(s) => {
                  setQuery(s);
                  run(s);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}
