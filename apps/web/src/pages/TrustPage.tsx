import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { analyzeProduct, analyzeSeller } from '../services/api';
import {
  AgentTrace,
  Chips,
  describeError,
  ErrorState,
  fadeUp,
  PageHeader,
  PageShell,
  SearchField,
  Segmented,
} from '../components/ui/kit';

type Mode = 'seller' | 'product';

const PIPELINE_STEPS = [
  'Locating the listing',
  'Collecting customer reviews',
  'Classifying review sentiment',
  'Detecting repetitive review patterns',
  'Weighing trust signals',
  'Calculating the trust score',
];

const SELLER_EXAMPLES = ['Appario Retail', 'RetailNet', 'Cloudtail India'];

export default function TrustPage() {
  const [mode, setMode] = useState<Mode>('seller');
  const [value, setValue] = useState('');
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (input: string) =>
      mode === 'seller' ? analyzeSeller(input) : analyzeProduct(input),
    onSuccess: (data) => navigate(`/trust/${data.analysisId}`, { state: { result: data } }),
  });

  const run = (input: string) => {
    const trimmed = input.trim();
    if (trimmed) mutation.mutate(trimmed);
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setValue('');
    mutation.reset();
  };

  return (
    <PageShell narrow tone="secondary">
      <div className="stack-8">
        <PageHeader
          tone="secondary"
          eyebrow="Trust analysis"
          eyebrowIcon={<ShieldCheck size={12} strokeWidth={2.6} />}
          title="Know who you are buying from"
          subtitle="Evidence-based authenticity analysis: review sentiment, repetition patterns and a transparent 0–100 trust score with the reasoning behind it."
        />

        <motion.div className="stack-6" variants={fadeUp}>
          <Segmented<Mode>
            ariaLabel="Analysis target"
            value={mode}
            onChange={switchMode}
            options={[
              { value: 'seller', label: 'Seller name' },
              { value: 'product', label: 'Product URL' },
            ]}
          />

          <SearchField
            key={mode}
            label={mode === 'seller' ? 'Which seller should we check?' : 'Which listing should we check?'}
            placeholder={
              mode === 'seller'
                ? 'e.g. Appario Retail'
                : 'Paste an Amazon or Flipkart product URL'
            }
            value={value}
            onChange={setValue}
            onSubmit={() => run(value)}
            loading={mutation.isPending}
            disabled={!value.trim()}
            submitLabel="Analyze"
            loadingLabel="Analyzing…"
            autoFocus
          />
        </motion.div>

        <AnimatePresence mode="wait">
          {mutation.isPending && (
            <motion.div key="pipeline" variants={fadeUp} initial="initial" animate="animate" exit="exit">
              <AgentTrace title="agent · trust analysis" steps={PIPELINE_STEPS} />
            </motion.div>
          )}

          {mutation.isError && (
            <motion.div key="error" initial="initial" animate="animate" exit="exit">
              <ErrorState
                title="Analysis failed"
                description={describeError(mutation.error).message}
                detail={describeError(mutation.error).detail}
                onRetry={() => (value.trim() ? run(value) : mutation.reset())}
                retryLabel="Retry analysis"
                secondaryAction={
                  <button type="button" className="btn btn-secondary" onClick={() => mutation.reset()}>
                    Start over
                  </button>
                }
              />
            </motion.div>
          )}

          {mode === 'seller' && !mutation.isPending && !mutation.isError && (
            <motion.div key="examples" variants={fadeUp} initial="initial" animate="animate" exit="exit">
              <Chips
                label="Popular sellers"
                items={SELLER_EXAMPLES}
                onPick={(s) => {
                  setValue(s);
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
