import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { BookText } from 'lucide-react';
import { fadeUp, PageHeader, PageShell, stagger } from '../components/ui/kit';
import './DocsPage.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'getting-started', label: 'Getting started' },
  { id: 'environment', label: 'Environment' },
  { id: 'api', label: 'API reference' },
  { id: 'trust-methodology', label: 'Trust methodology' },
  { id: 'design-system', label: 'Design system' },
];

const SECTION_IDS = SECTIONS.map((s) => s.id);

export default function DocsPage() {
  const activeId = useScrollSpy(SECTION_IDS);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <PageShell>
      <div className="stack-8">
        <PageHeader
          eyebrow="Documentation"
          eyebrowIcon={<BookText size={12} strokeWidth={2.6} />}
          title="How ScrapeIT works"
          subtitle="The services behind the product, the contracts they expose, and the exact formula that produces a trust score."
        />

        <motion.div className="docs" variants={fadeUp}>
          <nav className="docs-toc" aria-label="Documentation sections">
            <span className="caption docs-toc__label">On this page</span>
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`docs-toc__link${activeId === section.id ? ' docs-toc__link--active' : ''}`}
                aria-current={activeId === section.id ? 'true' : undefined}
                onClick={() => goTo(section.id)}
              >
                {section.label}
              </button>
            ))}
          </nav>

          <motion.div className="docs-body" variants={stagger}>
            <Section
              id="overview"
              title="Overview"
              lead="ScrapeIT is a product intelligence platform with two independent capabilities that share one agent layer and one data pipeline."
            >
              <p className="text-sm text-muted">
                <strong>Price comparison</strong> takes a plain-language product name, normalizes it
                into brand, model and variant, searches Amazon and Flipkart in parallel via
                Bright Data collectors, matches the results back to the same product, and returns the
                lowest verified offer.
              </p>
              <p className="text-sm text-muted">
                <strong>Trust analysis</strong> takes a seller name or a product URL, collects its
                customer reviews, classifies each review's sentiment, measures how repetitive the
                review corpus is, and derives a deterministic 0–100 trust score from those two
                measurements.
              </p>
              <p className="text-sm text-muted">
                The language model is used only to <em>parse and classify</em>. It never invents
                product data and never produces the trust score — every number the UI shows is
                computed from scraped evidence.
              </p>
            </Section>

            <Section
              id="architecture"
              title="Architecture"
              lead="Four independently deployable pieces communicating over HTTP."
            >
              <div className="flow">
                <FlowStep
                  index={1}
                  title="Web app — port 5173"
                  desc="React + Vite single-page app. Talks directly to the two domain services and to the orchestrator."
                />
                <FlowStep
                  index={2}
                  title="Agent orchestrator — port 3001"
                  desc="Classifies user intent, selects the right tool, and coordinates multi-service workflows. Backed by Groq."
                />
                <FlowStep
                  index={3}
                  title="Price comparison service — port 3002"
                  desc="Bright Data collectors per platform, product normalization and matching, best-offer selection, scraper health telemetry."
                />
                <FlowStep
                  index={4}
                  title="Authenticity service — port 3003"
                  desc="Review collection, sentiment classification, Jaccard repetition detection, deterministic trust scoring. Persists analyses in MongoDB."
                />
              </div>
              <p className="text-sm text-muted">
                Shared TypeScript contracts live in <code className="inline">packages/shared-types</code>;
                logging, config and validation helpers live in{' '}
                <code className="inline">packages/shared-utils</code>.
              </p>
            </Section>

            <Section
              id="getting-started"
              title="Getting started"
              lead="Install once at the monorepo root, then run every service together."
            >
              <CodeBlock
                lines={[
                  ['# install workspace dependencies', true],
                  ['npm install', false],
                  ['', false],
                  ['# copy the env template and fill in your keys', true],
                  ['cp .env.example .env', false],
                  ['', false],
                  ['# build the shared packages first', true],
                  ['npm run build', false],
                  ['', false],
                  ['# start web + all three services', true],
                  ['npm run dev', false],
                ]}
              />
              <p className="text-sm text-muted">
                Individual services can be started on their own with{' '}
                <code className="inline">npm run dev:web</code>,{' '}
                <code className="inline">npm run dev:orchestrator</code>,{' '}
                <code className="inline">npm run dev:price</code> or{' '}
                <code className="inline">npm run dev:auth</code>.
              </p>
            </Section>

            <Section
              id="environment"
              title="Environment"
              lead="Every service reads the same .env at the monorepo root."
            >
              <h3 className="docs-subhead">Groq (LLM provider)</h3>
              <div className="env-table">
                <EnvRow
                  name="GROQ_API_KEY"
                  desc="Required. Create one at console.groq.com → API Keys."
                />
                <EnvRow
                  name="GROQ_MODEL"
                  desc="Optional. Defaults to llama-3.3-70b-versatile. Any Groq-hosted chat model works."
                />
                <EnvRow
                  name="GROQ_BASE_URL"
                  desc="Optional. Defaults to Groq's OpenAI-compatible endpoint; only change it to route through a proxy."
                />
              </div>

              <h3 className="docs-subhead">Bright Data</h3>
              <div className="env-table">
                <EnvRow name="BRIGHT_DATA_API_TOKEN" desc="Required. Account Settings → API tokens." />
                <EnvRow
                  name="BRIGHT_DATA_*_COLLECTOR_ID"
                  desc="One dataset per platform. Amazon uses the products-search dataset; Flipkart uses the search dataset."
                />
                <EnvRow
                  name="BRIGHT_DATA_*_DATASET_ID"
                  desc="Optional alternative to custom collectors, using pre-built datasets."
                />
              </div>

              <h3 className="docs-subhead">Infrastructure</h3>
              <div className="env-table">
                <EnvRow name="MONGODB_URI" desc="Required by the authenticity service to persist analyses." />
                <EnvRow
                  name="ORCHESTRATOR_PORT / PRICE_COMPARISON_PORT / AUTHENTICITY_PORT"
                  desc="Optional port overrides. Default to 3001, 3002 and 3003."
                />
              </div>
            </Section>

            <Section
              id="api"
              title="API reference"
              lead="Three services, each mounted under its own /api namespace."
            >
              <EndpointGroup title="Agent orchestrator" port="localhost:3001">
                <Endpoint
                  method="POST"
                  path="/api/agent/query"
                  desc="Natural-language entry point"
                />
              </EndpointGroup>

              <EndpointGroup title="Price comparison" port="localhost:3002">
                <Endpoint method="POST" path="/api/comparison/search" desc="Run a comparison" />
                <Endpoint method="GET" path="/api/comparison/:id" desc="Fetch a saved comparison" />
                <Endpoint method="GET" path="/api/scraper/health" desc="Collector telemetry" />
              </EndpointGroup>

              <EndpointGroup title="Authenticity" port="localhost:3003">
                <Endpoint method="POST" path="/api/authenticity/seller" desc="Analyze a seller" />
                <Endpoint method="POST" path="/api/authenticity/product" desc="Analyze a listing URL" />
                <Endpoint method="GET" path="/api/authenticity/:id" desc="Fetch a saved analysis" />
              </EndpointGroup>

              <h3 className="docs-subhead">Example — run a comparison</h3>
              <CodeBlock
                lines={[
                  ['curl -X POST http://localhost:3002/api/comparison/search \\', false],
                  ['  -H "Content-Type: application/json" \\', false],
                  ['  -d \'{ "query": "Sony WH-1000XM5" }\'', false],
                ]}
              />
            </Section>

            <Section
              id="trust-methodology"
              title="Trust methodology"
              lead="The score is deterministic and auditable — the same review data always produces the same number."
            >
              <CodeBlock
                lines={[
                  ['sentimentScore    = positiveRatio × 60          ', true],
                  ['authenticityScore = (1 − repetitionRate) × 40   ', true],
                  ['trustScore        = round(sentimentScore + authenticityScore)', false],
                ]}
              />
              <p className="text-sm text-muted">
                Sentiment contributes at most 60 points and review authenticity at most 40. A corpus
                with fewer than three reviews is reported as insufficient evidence regardless of the
                arithmetic. The current methodology version is recorded on every stored analysis, so
                past results stay interpretable after the formula changes.
              </p>

              <div className="bands">
                <Band range="75–100" label="Appears trustworthy" tone="var(--success)" />
                <Band range="50–74" label="Mixed trust signals" tone="var(--warning)" />
                <Band range="25–49" label="Potentially suspicious" tone="var(--danger)" />
                <Band range="0–24" label="Insufficient evidence" tone="var(--text-secondary)" />
              </div>
            </Section>

            <Section
              id="design-system"
              title="Design system"
              lead="One token set drives color, spacing, radius, elevation and motion across every screen."
            >
              <p className="text-sm text-muted">
                Tokens are defined once in <code className="inline">src/index.css</code>: semantic
                colors (surface, primary, success, warning, danger, text ramp), a 4px spacing scale,
                five radii, three elevations, and a single shared easing curve. Components never
                hard-code a color or a pixel value.
              </p>
              <p className="text-sm text-muted">
                Shared primitives live in{' '}
                <code className="inline">src/components/ui/kit.tsx</code> — search field, segmented
                control, agent pipeline, metric bar, stat tile, empty and error states — alongside the
                two motion variants every animated element in the product uses. Platform branding
                appears only as a thin accent edge so Amazon and Flipkart stay recognizable
                without fragmenting the interface.
              </p>
              <p className="text-sm text-muted">
                Motion respects <code className="inline">prefers-reduced-motion</code>: animations
                collapse and smooth scrolling is disabled entirely for users who ask for it.
              </p>
            </Section>
          </motion.div>
        </motion.div>
      </div>
    </PageShell>
  );
}

/* ── Section primitives ─────────────────────────────────── */
function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <motion.section className="docs-section" id={id} variants={fadeUp} aria-labelledby={`${id}-title`}>
      <h2 className="heading-3" id={`${id}-title`}>
        {title}
      </h2>
      <p className="docs-section__lead">{lead}</p>
      {children}
    </motion.section>
  );
}

function CodeBlock({ lines }: { lines: [string, boolean][] }) {
  return (
    <div className="code-block">
      <pre>
        {lines.map(([text, isComment], i) => (
          <span key={i} className={isComment ? 'code-block__comment' : undefined}>
            {text}
            {i < lines.length - 1 ? '\n' : ''}
          </span>
        ))}
      </pre>
    </div>
  );
}

function EndpointGroup({
  title,
  port,
  children,
}: {
  title: string;
  port: string;
  children: ReactNode;
}) {
  return (
    <div className="endpoint-group">
      <div className="endpoint-group__head">
        <h3 className="docs-subhead">{title}</h3>
        <span className="endpoint-group__port">{port}</span>
      </div>
      {children}
    </div>
  );
}

function Endpoint({
  method,
  path,
  desc,
}: {
  method: 'GET' | 'POST';
  path: string;
  desc: string;
}) {
  return (
    <div className="endpoint">
      <span className={`endpoint__method endpoint__method--${method.toLowerCase()}`}>{method}</span>
      <span className="endpoint__path">{path}</span>
      <span className="endpoint__desc">{desc}</span>
    </div>
  );
}

function EnvRow({ name, desc }: { name: string; desc: string }) {
  return (
    <div className="env-row">
      <span className="env-row__key">{name}</span>
      <span className="env-row__desc">{desc}</span>
    </div>
  );
}

function FlowStep({ index, title, desc }: { index: number; title: string; desc: string }) {
  return (
    <div className="flow-step">
      <span className="flow-step__index" aria-hidden>
        {index}
      </span>
      <div className="flow-step__body">
        <span className="flow-step__title">{title}</span>
        <span className="flow-step__desc">{desc}</span>
      </div>
    </div>
  );
}

function Band({ range, label, tone }: { range: string; label: string; tone: string }) {
  return (
    <div className="band" style={{ ['--band-tone' as string]: tone }}>
      <span className="band__range numeral">{range}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

/* ── Scroll spy for the table of contents ───────────────── */
function useScrollSpy(ids: string[]) {
  const [activeId, setActiveId] = useState(ids[0]);
  const visible = useRef(new Map<string, number>());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.current.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        // Whichever tracked section occupies the most of the viewport wins.
        let best = '';
        let bestRatio = 0;
        for (const [id, ratio] of visible.current) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        if (best) setActiveId(best);
      },
      { rootMargin: '-96px 0px -55% 0px', threshold: [0, 0.25, 0.5, 1] },
    );

    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}
