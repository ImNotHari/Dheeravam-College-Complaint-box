import React from 'react'

interface ComplaintBoxIllustrationProps {
  className?: string
}

export const ComplaintBoxIllustration: React.FC<ComplaintBoxIllustrationProps> = ({
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 440 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible ${className}`}
      role="img"
      aria-label="Hand-drawn red Dheeravam Union complaint box with floating notes, envelope, pencil, and paper airplane"
    >
      {/* Subtle drop shadow under the box */}
      <path
        d="M112 454 L254 494 L322 442 L310 434 L122 444 Z"
        fill="#141312"
        fillOpacity="0.08"
      />

      {/* FLOATING GROUP 1: Top & Right Elements */}
      <g>
        {/* Top curled note */}
        <g transform="translate(148, 28) rotate(-14)">
          <path
            d="M4 12 C18 9, 34 6, 46 2 C49 20, 52 38, 62 48 C48 56, 30 62, 16 62 C8 50, 6 32, 4 12 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 22 C20 19, 25 22, 31 19 M16 32 C24 29, 32 31, 41 27 M19 42 C27 39, 34 40, 44 37 M23 51 C31 48, 39 48, 48 45"
            stroke="#181615"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Curled fold edge */}
          <path
            d="M46 53 C53 50, 59 47, 63 45"
            stroke="#181615"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Exclamation mark */}
        <g transform="translate(274, 38) rotate(14)">
          <path
            d="M8 2 L14 3 L10 26 L6 25 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle
            cx="7.5"
            cy="34"
            r="2.6"
            fill="#181615"
          />
        </g>

        {/* Paper Airplane + curly trail */}
        <g transform="translate(306, 42)">
          <path
            d="M6 28 L66 8 L38 48 L28 33 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M66 8 L28 33 L25 46 L35 37"
            fill="#EDE7DA"
            stroke="#181615"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Curly flight trail */}
          <path
            d="M2 46 C-12 58, -8 74, 2 76 C12 78, 12 66, 2 67 C-10 68, -22 86, -24 106"
            stroke="#181615"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* 4-point sparkle right */}
        <path
          d="M366 112 Q368 122 378 124 Q368 126 366 136 Q364 126 354 124 Q364 122 366 112 Z"
          fill="#FAF7F0"
          stroke="#181615"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Right wavy note */}
        <g transform="translate(292, 134) rotate(24)">
          <path
            d="M12 4 L58 10 C55 28, 49 48, 46 66 L2 58 C6 40, 10 22, 12 4 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M18 17 C26 16, 35 20, 44 19 M16 28 C25 27, 34 31, 43 30 M13 39 C22 38, 31 42, 40 41 M11 50 C19 49, 27 52, 34 51"
            stroke="#181615"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* FLOATING GROUP 2: Left & Center Notes */}
      <g>
        {/* Pencil upper-left */}
        <g transform="translate(86, 62) rotate(-42)">
          {/* Body */}
          <rect
            x="0"
            y="8"
            width="14"
            height="54"
            rx="2"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.3"
          />
          {/* Eraser + ferrule */}
          <path
            d="M0 10 C0 3, 14 3, 14 10"
            fill="#EDE7DA"
            stroke="#181615"
            strokeWidth="2.3"
          />
          <line x1="0" y1="15" x2="14" y2="15" stroke="#181615" strokeWidth="2.2" />
          <line x1="0" y1="20" x2="14" y2="20" stroke="#181615" strokeWidth="1.8" />
          <line x1="5" y1="20" x2="5" y2="62" stroke="#181615" strokeWidth="1.5" />
          <line x1="9.5" y1="20" x2="9.5" y2="62" stroke="#181615" strokeWidth="1.5" />
          {/* Tip */}
          <path
            d="M0 62 L7 77 L14 62 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M4.5 71 L7 77 L9.5 71 Z" fill="#181615" />
        </g>

        {/* Small circle dot near pencil */}
        <circle cx="139" cy="96" r="3" fill="#FAF7F0" stroke="#181615" strokeWidth="2" />

        {/* Small lightning spark upper-left */}
        <path
          d="M54 114 L76 122 L66 128 L88 140 L64 134 L72 126 Z"
          fill="#FAF7F0"
          stroke="#181615"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Far-left note */}
        <g transform="translate(56, 152) rotate(-26)">
          <path
            d="M4 12 L42 2 C45 18, 49 34, 56 46 L16 58 C9 44, 6 28, 4 12 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M12 20 L34 14 M15 30 L38 24 M18 40 L40 34 M21 49 L34 45"
            stroke="#181615"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>

        {/* Center-left curled note */}
        <g transform="translate(144, 124) rotate(-18)">
          <path
            d="M4 8 L48 4 C49 24, 52 44, 64 56 C48 64, 30 68, 12 66 C6 48, 4 28, 4 8 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 20 C22 17, 29 22, 37 18 M15 32 C24 29, 32 32, 42 29 M17 44 C26 41, 35 43, 45 40 M20 55 C29 53, 38 53, 47 50"
            stroke="#181615"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Center-right large note */}
        <g transform="translate(212, 78) rotate(18)">
          <path
            d="M10 4 L64 8 C60 30, 56 54, 48 76 L0 64 C6 44, 9 24, 10 4 Z"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M18 18 L52 21 M16 29 L50 32 M14 40 L48 43 M12 51 L42 54 M28 63 C32 59, 36 65, 41 61"
            stroke="#181615"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Small comic accents around lower burst */}
      {/* 5-point star left */}
      <path
        d="M72 222 L76 232 L87 232 L78 238 L81 248 L72 242 L63 248 L66 238 L57 232 L68 232 Z"
        fill="#FAF7F0"
        stroke="#181615"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Curly burst lines left */}
      <path
        d="M126 206 C132 198, 146 200, 144 210 C142 218, 134 214, 138 208"
        stroke="#181615"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M96 244 L122 249 L116 231 L148 260"
        stroke="#181615"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Motion swirl right */}
      <path
        d="M298 228 C306 226, 310 234, 304 240 C298 245, 290 240, 293 233 C295 229, 300 230, 301 234"
        stroke="#181615"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Lightning bolt center-right */}
      <path
        d="M276 166 L266 190 L276 188 L266 208 L286 182 L276 184 Z"
        fill="#FAF7F0"
        stroke="#181615"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Lightning bolt far-right */}
      <path
        d="M366 218 L340 226 L348 232 L322 248 L352 238 L345 232 Z"
        fill="#FAF7F0"
        stroke="#181615"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Radiating ticks far-right */}
      <path
        d="M372 178 L385 173 M374 192 L384 193"
        stroke="#181615"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Radiating lines above slot */}
      <path
        d="M170 228 C176 236, 182 246, 184 256 M166 244 C172 248, 176 254, 178 260"
        stroke="#181615"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Envelope hovering above the slot */}
      <g transform="translate(216, 198) rotate(24)">
        <rect
          x="0"
          y="0"
          width="60"
          height="40"
          rx="2.5"
          fill="#FAF7F0"
          stroke="#181615"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M2 2 L30 24 L58 2"
          stroke="#181615"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 38 L22 20 M58 38 L38 20"
          stroke="#181615"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* ==================== THE RED COMPLAINT BOX ==================== */}
      <g>
        {/* Front Face */}
        <path
          d="M116 326 L254 352 L252 486 L120 452 Z"
          fill="#E93E2B"
          stroke="#181615"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Right Side Face (darker red for 3D depth) */}
        <path
          d="M254 352 L316 300 L312 436 L252 486 Z"
          fill="#C93020"
          stroke="#181615"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Subtle ink hatch shading lines on box */}
        <path
          d="M126 445 L140 449 M228 468 L244 456 M236 474 L245 466 M262 468 L278 454 M296 330 L308 320"
          stroke="#181615"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />

        {/* Lid Front Rim */}
        <path
          d="M108 312 L258 340 L256 355 L110 326 Z"
          fill="#E93E2B"
          stroke="#181615"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Lid Right Rim */}
        <path
          d="M258 340 L324 282 L322 297 L256 355 Z"
          fill="#C42C1D"
          stroke="#181615"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Lid Top Surface */}
        <path
          d="M108 312 L176 258 L324 282 L258 340 Z"
          fill="#F04C38"
          stroke="#181615"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Crisp light highlight along lid front edge */}
        <path
          d="M118 312 L251 336"
          stroke="#FAF7F0"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        <path
          d="M261 336 L316 287"
          stroke="#FAF7F0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.4"
        />

        {/* Slot on Top of Lid */}
        <path
          d="M162 298 L173 288 L266 305 L255 316 Z"
          fill="#2A1714"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Paper Note Sliding Into the Slot */}
        <path
          d="M188 303 C194 282, 204 264, 218 248 L272 268 C258 282, 250 298, 245 314 Z"
          fill="#FAF7F0"
          stroke="#181615"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Writing squiggles on the inserted note */}
        <path
          d="M214 266 C224 264, 234 271, 244 270 M209 276 C220 275, 230 282, 240 281 M204 286 C215 285, 224 291, 234 291 M201 296 C210 296, 218 300, 226 300"
          stroke="#181615"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
