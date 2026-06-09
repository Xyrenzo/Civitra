function HeatmapIntelligence() {
  return (
    <section className="heatmap-section" id="heatmap" data-reveal>
      <div className="section-shell heatmap-inner">
        <div className="heatmap-copy">
          <p className="eyebrow">[ HEATMAP INTELLIGENCE ]</p>
          <h2>Transform individual reports into city-wide infrastructure intelligence</h2>
          <p>
            Instead of treating complaints as isolated tickets, Civitra clusters repeated issues,
            scores risk density, and highlights the roads, junctions, and drainage zones that need
            priority engineering attention.
          </p>
          <div className="heatmap-facts">
            <span>Duplicate-aware clustering</span>
            <span>Severity-weighted risk zones</span>
            <span>Repair priority modelling</span>
          </div>
        </div>

        <div className="heatmap-mockup" aria-label="City heatmap mockup">
          <div className="heatmap-toolbar">
            <span>AKTAU / SECTOR-4</span>
            <strong>Risk density scan</strong>
          </div>
          <svg viewBox="0 0 620 420" role="img">
            <title>Dark city map with low, medium, and high risk zones</title>
            <defs>
              <radialGradient id="lowRisk">
                <stop offset="0%" stopColor="#2D9CDB" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#2D9CDB" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mediumRiskHeat">
                <stop offset="0%" stopColor="#F2994A" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#F2994A" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="highRiskHeat">
                <stop offset="0%" stopColor="#C0392B" stopOpacity="0.56" />
                <stop offset="100%" stopColor="#C0392B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path className="heatmap-road" d="M54 76h510M54 154h510M54 232h510M54 314h510M112 42v328M224 42v328M338 42v328M456 42v328" />
            <path className="heatmap-artery" d="M38 350C132 238 222 248 314 172s156-106 270-72" />
            <path className="heatmap-artery heatmap-artery--secondary" d="M92 116c82 56 152 82 244 78 78-4 142 24 192 88" />
            <circle cx="442" cy="154" r="124" fill="url(#highRiskHeat)" />
            <circle cx="216" cy="292" r="104" fill="url(#mediumRiskHeat)" />
            <circle cx="506" cy="306" r="82" fill="url(#lowRisk)" />
            <g className="heatmap-nodes">
              <circle cx="112" cy="154" r="5" />
              <circle cx="224" cy="232" r="5" />
              <circle cx="338" cy="154" r="6" />
              <circle cx="456" cy="314" r="5" />
              <circle cx="442" cy="154" r="8" />
            </g>
          </svg>
          <div className="heatmap-legend">
            <span><i className="low"></i> Low Risk</span>
            <span><i className="medium"></i> Medium Risk</span>
            <span><i className="high"></i> High Risk</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeatmapIntelligence
