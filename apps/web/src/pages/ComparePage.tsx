import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { IndianRupee } from 'lucide-react';
import { searchComparison } from '../services/api';
import {
  AgentTrace,
  Chips,
  describeError,
  ErrorState,
  fadeUp,
  PageHeader,
  PageShell,
  SearchField,
} from '../components/ui/kit';

const SUGGESTIONS = [
  'iPhone 17 Pro 256GB',
  'Samsung Galaxy S25 Ultra',
  'Sony WH-1000XM5',
  'MacBook Air M3',
];

const PIPELINE_STEPS = [
  'Understanding your product',
  'Routing through India',
  'Routing through the United States',
  'Routing through the United Kingdom',
  'Routing through Germany',
  'Routing through the UAE',
  'Matching product variants',
  'Comparing prices',
];

export default function ComparePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (q: string) => searchComparison(q),
    onSuccess: (data) => {
      navigate(`/compare/${data.comparisonId}`, { state: { result: data } });
    },
  });

  const run = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length >= 2) mutation.mutate(trimmed);
  };

  return (
    <PageShell narrow>
      <div className="stack-8">
        <PageHeader
          eyebrow="Price comparison"
          eyebrowIcon={<IndianRupee size={12} strokeWidth={2.6} />}
          title="Find the lowest price, everywhere at once"
          subtitle="Name a product and the agent scrapes Amazon storefronts in five countries in parallel — through residential exit nodes in each — so you see what the same product actually costs worldwide."
        />

        <motion.div variants={fadeUp}>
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
            <motion.div key="pipeline" variants={fadeUp} initial="initial" animate="animate" exit="exit">
              <AgentTrace title="agent · price comparison" steps={PIPELINE_STEPS} />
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
              <Chips label="Try one of these" items={SUGGESTIONS} onPick={(s) => { setQuery(s); run(s); }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}
