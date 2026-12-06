export function HeroIllustration() {
  return (
    <div
      className="dev-hero__illustration"
      role="img"
      aria-label="An isometric website map with Claude, OpenAI, Perplexity and Cursor connected to its pages"
    >
      <svg
        className="dev-hero__illustration-svg"
        viewBox="0 0 960 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g transform="translate(130, 80)">
          <path className="dev-iso-draw" d="M80 140 L460 15 L690 130 L310 255 Z" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.3" />
          <circle cx="135" cy="135" r="3" fill="rgba(255,255,255,0.3)" />
          <circle cx="150" cy="130" r="3" fill="rgba(255,255,255,0.3)" />
          <circle cx="165" cy="125" r="3" fill="rgba(255,255,255,0.3)" />
          <path className="dev-iso-draw" d="M445 35 L585 105 L565 112 L425 42 Z" fill="#f4d47e" />
          <path className="dev-iso-draw" d="M135 152 L215 126 L295 166 L215 192 Z" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.17)" strokeWidth="1.3" />
          <path className="dev-iso-draw" d="M160 155 L205 140 M175 163 L220 148 M190 171 L235 156" stroke="rgba(255,255,255,0.22)" strokeWidth="1.3" />
          <path className="dev-iso-draw" d="M245 115 L395 66 L435 86 L285 135 Z" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.17)" strokeWidth="1.3" />
          <path className="dev-iso-draw" d="M300 142 L370 119 L420 144 L350 167 Z M385 114 L455 91 L505 116 L435 139 Z M360 172 L430 149 L480 174 L410 197 Z M445 144 L515 121 L565 146 L495 169 Z" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.17)" strokeWidth="1.3" />
          <path className="dev-iso-draw" d="M425 204 L575 155 L605 170 L455 219 Z" fill="rgba(244,212,126,0.08)" stroke="rgba(244,212,126,0.38)" strokeWidth="1.3" />
        </g>

        <g className="dev-iso-token dev-iso-token--one" transform="translate(210 75)">
          <path d="M0 17V55" stroke="rgba(255,255,255,0.24)" strokeWidth="1.3" />
          <circle r="17" fill="#d97757" />
          <text y="3" textAnchor="middle" fill="#10100e" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fontWeight="600">CLAUDE</text>
        </g>
        <g className="dev-iso-token dev-iso-token--two" transform="translate(480 35)">
          <path d="M0 17V55" stroke="rgba(255,255,255,0.24)" strokeWidth="1.3" />
          <circle r="17" fill="#63b497" />
          <text y="3" textAnchor="middle" fill="#10100e" fontFamily="JetBrains Mono, monospace" fontSize="6.2" fontWeight="600">OPENAI</text>
        </g>
        <g className="dev-iso-token dev-iso-token--three" transform="translate(740 105)">
          <path d="M0 17V55" stroke="rgba(255,255,255,0.24)" strokeWidth="1.3" />
          <circle r="17" fill="#7a9b8a" />
          <text y="2" textAnchor="middle" fill="#10100e" fontFamily="JetBrains Mono, monospace" fontSize="5.1" fontWeight="600">PERPLEXITY</text>
        </g>
        <g className="dev-iso-token dev-iso-token--four" transform="translate(690 235)">
          <path d="M0 17V55" stroke="rgba(255,255,255,0.24)" strokeWidth="1.3" />
          <circle r="17" fill="#a6a2b4" />
          <text y="3" textAnchor="middle" fill="#10100e" fontFamily="JetBrains Mono, monospace" fontSize="6.8" fontWeight="600">CURSOR</text>
        </g>
      </svg>
    </div>
  );
}
