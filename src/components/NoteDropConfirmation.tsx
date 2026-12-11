import React from 'react'

interface NoteDropConfirmationProps {
  className?: string
}

export const NoteDropConfirmation: React.FC<NoteDropConfirmationProps> = ({
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible ${className}`}
      role="img"
      aria-label="Note falling into the red complaint box"
    >
      <defs>
        {/* Clip along the exact front edge of the slot (90,99 -> 158,112) */}
        <clipPath id="confirm-slot-clip">
          <path d="M20 0 H220 V112 L158 111 L90 98 L20 98 Z" />
        </clipPath>
      </defs>

      {/* Subtle shadow under box */}
      <path
        d="M52 194 L156 216 L204 184 L196 179 L60 186 Z"
        fill="#141312"
        fillOpacity="0.09"
      />

      <g className="animate-confirm-box">
        {/* Box Front Face */}
        <path
          d="M58 118 L156 136 L154 210 L62 188 Z"
          fill="#E93E2B"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Box Right Side Face */}
        <path
          d="M156 136 L200 100 L198 176 L154 210 Z"
          fill="#C93020"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Lid Front Rim */}
        <path
          d="M52 108 L158 128 L156 138 L54 118 Z"
          fill="#E93E2B"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Lid Right Rim */}
        <path
          d="M158 128 L206 88 L204 98 L156 138 Z"
          fill="#C42C1D"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Lid Top Surface */}
        <path
          d="M52 108 L100 72 L206 88 L158 128 Z"
          fill="#F04C38"
          stroke="#181615"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Lid Highlight */}
        <path
          d="M60 108 L152 125"
          stroke="#FAF7F0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Slot on Top of Lid */}
        <path
          d="M90 99 L98 92 L166 104 L158 112 Z"
          fill="#2A1714"
          stroke="#181615"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Falling Note (clipped at the exact slot mouth so it drops completely inside) */}
        <g clipPath="url(#confirm-slot-clip)">
          <g className="animate-confirm-note">
            <path
              d="M110 46 L152 57 L142 98 L100 87 Z"
              fill="#FAF7F0"
              stroke="#181615"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M115 59 L142 66 M112 69 L139 76 M109 79 L133 85"
              stroke="#181615"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </svg>
  )
}
