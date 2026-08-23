import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { BookText } from 'lucide-react';
import { fadeUp, PageHeader, PageShell, stagger } from '../components/ui/kit';
import ArchitectureDiagram from '../components/docs/ArchitectureDiagram';
import './DocsPage.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'coverage', label: 'Country coverage' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'bright-data', label: 'Bright Data' },
  { id: 'getting-started', label: 'Getting started' },
  { id: 'environment', label: 'Environment' },
  { id: 'api', label: 'API reference' },
  { id: 'trust-methodology', label: 'Trust methodology' },
  { id: 'deployment', label: 'Deployment' },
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
                <strong>Price comparison</strong> is scoped to a country. You choose a market, and
                the agent scrapes every retailer reachable there in parallel — through a Bright Data
                residential route inside that country, so the pages returned are what a local shopper
                sees. Listings are matched back to the same product, accessories are filtered out,
                and what remains is ranked in local currency.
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
              id="coverage"
              title="Country coverage"
              lead="Coverage is uneven by design — it reflects what can genuinely be scraped today, not an aspirational list."
            >
              <div className="env-table">
                <EnvRow name="India · INR" desc="Amazon. Flipkart is implemented but gated behind Bright Data KYC verification." />
                <EnvRow name="United States · USD" desc="Amazon, Walmart, Newegg — a genuine three-way comparison in one currency." />
                <EnvRow name="United Kingdom · GBP" desc="Amazon. Argos is reachable but renders its results client-side." />
                <EnvRow name="Germany · EUR" desc="Amazon and MediaMarkt, the latter via published schema.org JSON-LD." />
                <EnvRow name="United Arab Emirates · AED" desc="Amazon." />
              </div>
              <p className="text-sm text-muted">
                Prices are never converted between currencies. A comparison covers one country, so
                every listing in a result set shares a currency and ranks directly — no exchange
                rate is applied anywhere in the system.
              </p>
              <p className="text-sm text-muted">
                Two limits shape this list. Several Indian retailers sit behind Bright Data&apos;s KYC
                policy for residential access, and several storefronts render prices in the browser,
                which the Web Unlocker&apos;s raw HTML response does not execute.
              </p>
            </Section>

            <Section
              id="architecture"
              title="Architecture"
              lead="Four independently deployable pieces communicating over HTTP, and one Bright Data zone standing between the services and the public web."
            >
              <ArchitectureDiagram />
            </Section>

            <Section
              id="bright-data"
              title="Bright Data"
              lead="Every page this app reads comes through Bright Data. Two of its products are wired in — one carries the live traffic, the other is implemented and dormant."
            >
              <h3 className="docs-subhead">Web Unlocker — the live path</h3>
              <p className="text-sm text-muted">
                All scraping runs through a Web Unlocker <em>zone</em>. The service posts a target
                URL to <code className="inline">POST /request</code> with the zone name and an ISO
                country code, and receives fully rendered HTML back. Proxy rotation, CAPTCHA
                solving, TLS fingerprinting and bot-detection bypass are all handled upstream, so
                the adapters only ever deal with markup.
              </p>
              <CodeBlock
                lines={[
                  ['POST https://api.brightdata.com/request', false],
                  ['Authorization: Bearer $BRIGHT_DATA_API_TOKEN', false],
                  ['', false],
                  ['{ "zone": "mcp_unlocker",', false],
                  ['  "url": "https://www.amazon.de/s?k=sony+wh-1000xm5",', false],
                  ['  "country": "de",           // residential exit node in Germany', true],
                  ['  "format": "raw" }', false],
                ]}
              />
              <p className="text-sm text-muted">
                The <code className="inline">country</code> parameter is what makes the whole
                product work. Requesting amazon.de from an Indian IP returns Indian pricing and
                redirects; requesting it through a German exit node returns German pricing, German
                product titles and German stock status. That single field is the difference between
                one market and five.
              </p>

              <h3 className="docs-subhead">Scraper Studio — implemented, currently dormant</h3>
              <p className="text-sm text-muted">
                Scraper Studio is Bright Data&apos;s managed-collector product: you build a scraper
                against a site in their studio, publish it, and get a collector ID
                (<code className="inline">c_…</code>) or dataset ID (<code className="inline">gd_…</code>)
                to trigger by API. Its advantage over raw scraping is <strong>self-healing</strong> —
                when a site changes its DOM, Bright Data repairs the selectors on their side and the
                collector keeps returning valid rows without a code change.
              </p>
              <p className="text-sm text-muted">
                That path is written into <code className="inline">bright-data.provider.ts</code>:
                trigger, poll for the snapshot, download rows, validate them, and on a degraded
                result re-trigger once so the retry benefits from Bright Data&apos;s repaired
                selectors. Each adapter still exposes{' '}
                <code className="inline">getCollectorId()</code> and{' '}
                <code className="inline">getDatasetId()</code> for it.
              </p>
              <CodeBlock
                lines={[
                  ['# Scraper Studio collector', true],
                  ['POST /dca/trigger?collector={COLLECTOR_ID}&queue_next=1', false],
                  ['GET  /dca/dataset?id={SNAPSHOT_ID}', false],
                  ['', false],
                  ['# Pre-built marketplace dataset', true],
                  ['POST /datasets/v3/trigger?dataset_id={DATASET_ID}&format=json', false],
                  ['GET  /datasets/v3/progress/{SNAPSHOT_ID}', false],
                  ['GET  /datasets/v3/snapshot/{SNAPSHOT_ID}?format=json', false],
                ]}
              />
              <p className="text-sm text-muted">
                It is dormant because the Datasets/Scrapers product is not enabled on the account
                this was built against — those endpoints answer{' '}
                <code className="inline">400 Customer is not active</code> while Web Unlocker on the
                same token works. The code prefers the zone whenever one is configured and falls
                back to the collector path otherwise, so enabling the product is a configuration
                change rather than a rewrite.
              </p>

              <h3 className="docs-subhead">Scraper health</h3>
              <p className="text-sm text-muted">
                Every scrape records an outcome against its platform — success, validation errors,
                consecutive failures — which is what the{' '}
                <code className="inline">/activity</code> screen reads. A retailer that starts
                returning unparseable markup shows up there before it shows up as a missing price.
              </p>

              <h3 className="docs-subhead">Access limits worth knowing</h3>
              <p className="text-sm text-muted">
                Bright Data gates residential access to some sites behind KYC verification,
                returning a plain-text refusal rather than an HTTP error — the provider detects that
                string explicitly and surfaces it as a designed error state. Separately, Web Unlocker
                returns raw HTML without executing JavaScript, so storefronts that render prices in
                the browser come back as empty shells. Those need the Scraping Browser zone, which
                runs a real browser over CDP.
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
                  name="BRIGHT_DATA_UNLOCKER_ZONE"
                  desc="Web Unlocker zone name, default mcp_unlocker. This is the live scrape path; the Datasets product is not required."
                />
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
                <Endpoint method="POST" path="/api/comparison/search" desc="Run a comparison (query + country)" />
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
                  ['  -d \'{ "query": "Sony WH-1000XM5", "country": "us" }\'', false],
                  ['', false],
                  ['# country is one of: in | us | gb | de | ae', true],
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
              id="deployment"
              title="Deployment"
              lead="Frontend on Netlify, the three services on Render, database on MongoDB Atlas. Blueprints for both live in the repo."
            >
              <h3 className="docs-subhead">Backend — Render</h3>
              <p className="text-sm text-muted">
                <code className="inline">render.yaml</code> is a Blueprint: Render reads it and
                creates all three services in one pass. Every build runs from the repository root,
                because the services import the shared workspace packages and those must compile
                first.
              </p>
              <CodeBlock
                lines={[
                  ['npm install && npm run build \\', false],
                  ['  && npm run build -w services/<name>', false],
                  ['', false],
                  ['# start', true],
                  ['node services/<name>/dist/server.js', false],
                ]}
              />
              <p className="text-sm text-muted">
                Secrets are marked <code className="inline">sync: false</code> and set per service in
                the dashboard: <code className="inline">MONGODB_URI</code>,{' '}
                <code className="inline">BRIGHT_DATA_API_TOKEN</code>,{' '}
                <code className="inline">GROQ_API_KEY</code> and{' '}
                <code className="inline">CORS_ORIGIN</code>. The orchestrator also needs the other
                two services&apos; URLs, which only exist after the first deploy — set them and
                redeploy it once.
              </p>

              <h3 className="docs-subhead">Frontend — Netlify</h3>
              <p className="text-sm text-muted">
                Base directory <code className="inline">apps/web</code>, build{' '}
                <code className="inline">npm install &amp;&amp; npm run build</code>, publish{' '}
                <code className="inline">dist</code>. The three{' '}
                <code className="inline">VITE_*</code> service URLs are baked in at build time, not
                read at runtime, so changing one needs a redeploy rather than a restart.
              </p>

              <h3 className="docs-subhead">Three things that bite</h3>
              <div className="env-table">
                <EnvRow
                  name="SPA fallback"
                  desc="netlify.toml rewrites /* to /index.html. Without it, refreshing /compare/:id returns 404 — there is no such file on disk, and the fetch-by-id fallback never gets a chance to run."
                />
                <EnvRow
                  name="PORT"
                  desc="Render injects PORT and health-checks that exact port. Service configs read PORT first, falling back to the per-service variable for local dev."
                />
                <EnvRow
                  name="Cold starts"
                  desc="Render free services sleep after ~15 minutes idle and take ~50s to wake. Warm each /health endpoint before a demo."
                />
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
