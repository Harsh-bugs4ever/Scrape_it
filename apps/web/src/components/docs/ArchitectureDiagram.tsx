import './architecture.css';

/**
 * Hand-drawn system diagram.
 *
 * The sketchy look is a real SVG technique rather than an image: a
 * feTurbulence + feDisplacementMap filter nudges every straight edge off true
 * by a pixel or two, which is what gives Excalidraw its character. Keeping it
 * as live SVG means it stays crisp at any zoom and inherits the theme tokens,
 * which a screenshot would not.
 */
export function ArchitectureDiagram() {
  return (
    <figure className="arch-figure">
      <div className="arch-scroll">
        <svg
          className="arch-svg"
          viewBox="0 0 900 660"
          role="img"
          aria-labelledby="arch-title arch-desc"
        >
          <title id="arch-title">ScrapeIT system architecture</title>
          <desc id="arch-desc">
            The browser calls the agent orchestrator, which coordinates the price comparison and
            authenticity services. Both use Groq for language tasks and MongoDB for storage, and
            both reach the public web through a Bright Data Web Unlocker zone, which routes each
            request through a residential exit node in the selected country.
          </desc>

          <defs>
            {/* The wobble that makes straight lines read as hand-drawn. */}
            <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" className="arch-arrowhead" />
            </marker>
          </defs>

          <g filter="url(#sketch)">
            {/* ── Browser ── */}
            <g className="arch-node arch-node--client">
              <rect x="330" y="24" width="240" height="62" rx="10" />
              <text className="arch-label" x="450" y="50">Browser · React SPA</text>
              <text className="arch-sub" x="450" y="70">localhost:5173</text>
            </g>

            <path className="arch-edge" d="M450 88 L450 128" markerEnd="url(#arrow)" />

            {/* ── Orchestrator ── */}
            <g className="arch-node arch-node--agent">
              <rect x="310" y="130" width="280" height="66" rx="10" />
              <text className="arch-label" x="450" y="158">Agent Orchestrator</text>
              <text className="arch-sub" x="450" y="178">:3001 · intent → tool selection</text>
            </g>

            {/* Groq, off to the side — it serves both services */}
            <g className="arch-node arch-node--aux">
              <rect x="700" y="132" width="164" height="62" rx="10" />
              <text className="arch-label" x="782" y="158">Groq LLM</text>
              <text className="arch-sub" x="782" y="178">parse · classify</text>
            </g>
            <path className="arch-edge arch-edge--dashed" d="M590 163 L700 163" markerEnd="url(#arrow)" />

            {/* ── Split to the two domain services ── */}
            <path className="arch-edge" d="M400 198 L250 246" markerEnd="url(#arrow)" />
            <path className="arch-edge" d="M500 198 L650 246" markerEnd="url(#arrow)" />

            <g className="arch-node arch-node--service">
              <rect x="70" y="248" width="290" height="78" rx="10" />
              <text className="arch-label" x="215" y="276">Price Comparison · :3002</text>
              <text className="arch-sub" x="215" y="296">one adapter per retailer</text>
              <text className="arch-sub" x="215" y="313">match · filter · rank</text>
            </g>

            <g className="arch-node arch-node--service">
              <rect x="540" y="248" width="290" height="78" rx="10" />
              <text className="arch-label" x="685" y="276">Authenticity · :3003</text>
              <text className="arch-sub" x="685" y="296">sentiment · repetition</text>
              <text className="arch-sub" x="685" y="313">deterministic trust score</text>
            </g>

            {/* ── MongoDB ── */}
            <g className="arch-node arch-node--store">
              <rect x="368" y="356" width="164" height="58" rx="10" />
              <text className="arch-label" x="450" y="382">MongoDB</text>
              <text className="arch-sub" x="450" y="400">results + analyses</text>
            </g>
            <path className="arch-edge arch-edge--dashed" d="M240 328 L380 358" markerEnd="url(#arrow)" />
            <path className="arch-edge arch-edge--dashed" d="M660 328 L520 358" markerEnd="url(#arrow)" />

            {/* ── Bright Data ── */}
            <path className="arch-edge" d="M215 328 L215 452" markerEnd="url(#arrow)" />
            <path className="arch-edge" d="M685 328 L685 452" markerEnd="url(#arrow)" />

            <g className="arch-node arch-node--bright">
              <rect x="120" y="454" width="660" height="80" rx="12" />
              <text className="arch-label" x="450" y="482">Bright Data · Web Unlocker zone</text>
              <text className="arch-sub" x="450" y="503">residential exit node chosen per country</text>
              <text className="arch-sub" x="450" y="521">proxy rotation · CAPTCHA · bot bypass</text>
            </g>

            <path className="arch-edge" d="M450 536 L450 576" markerEnd="url(#arrow)" />

            {/* ── Retailers ── */}
            <g className="arch-node arch-node--web">
              <rect x="90" y="578" width="720" height="62" rx="10" />
              <text className="arch-label" x="450" y="604">Live retailer storefronts</text>
              <text className="arch-sub" x="450" y="624">
                Amazon IN · US · UK · DE · AE   ·   Walmart   ·   Newegg   ·   MediaMarkt
              </text>
            </g>
          </g>
        </svg>
      </div>
      <figcaption className="arch-caption">
        Shared TypeScript contracts live in <code className="inline">packages/shared-types</code>;
        logging, config and validation helpers in{' '}
        <code className="inline">packages/shared-utils</code>. Every service reads one{' '}
        <code className="inline">.env</code> at the repo root.
      </figcaption>
    </figure>
  );
}

export default ArchitectureDiagram;
