import React from 'react'

export type FileAnimMode = 'pull' | 'put'

interface CaseFileAnimationProps {
  mode: FileAnimMode
  animKey: number
  code?: string
  className?: string
}

export const CaseFileAnimation: React.FC<CaseFileAnimationProps> = ({
  mode,
  animKey,
  code,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        key={`${mode}-${animKey}`}
        viewBox="0 0 92 74"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-14 w-[70px] shrink-0 overflow-visible"
        role="img"
        aria-label={
          mode === 'put'
            ? `Filing ${code ?? 'complaint'} into folder`
            : `Pulling ${code ?? 'complaint'} from folder`
        }
      >
        <defs>
          {/* Clip the paper sheet at the front pocket lip of the folder */}
          <clipPath id={`case-file-clip-${animKey}`}>
            <path d="M8 0 H84 V39 L14 39 Z" />
          </clipPath>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="46" cy="67" rx="34" ry="4" fill="#141312" fillOpacity="0.1" />

        <g className="animate-folder-settle">
          {/* Folder Back Cover + Tab */}
          <path
            d="M12 20 L16 12 H39 L44 20 H78 L76 62 H12 Z"
            fill="#E5C12A"
            stroke="#181615"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Complaint Paper Sheet (clipped at front pocket lip) */}
          <g clipPath={`url(#case-file-clip-${animKey})`}>
            <g className={mode === 'put' ? 'animate-file-put' : 'animate-file-pull'}>
              <rect
                x="23"
                y="10"
                width="46"
                height="38"
                rx="1.5"
                fill="#FAF7F0"
                stroke="#181615"
                strokeWidth="2.1"
              />
              {/* Red corner tag on the paper */}
              <rect x="28" y="15" width="12" height="4" fill="#EA3B28" />
              {/* Handwritten-style ink lines */}
              <path
                d="M28 24 H62 M28 30 H57 M28 36 H49"
                stroke="#181615"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Folder Front Pocket */}
          <path
            d="M10 34 H80 L76 63 H14 Z"
            fill="#F7D336"
            stroke="#181615"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />

          {/* Pocket Top Highlight */}
          <path
            d="M15 38 H74"
            stroke="#FAF7F0"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />

          {/* Union Stamp Mark on Folder */}
          <rect
            x="48"
            y="45"
            width="20"
            height="10"
            fill="#FAF7F0"
            stroke="#181615"
            strokeWidth="1.5"
          />
          <path
            d="M52 50 H64"
            stroke="#EA3B28"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <div className="hidden sm:flex flex-col">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A453F]">
          {mode === 'put' ? 'FILED IN ARCHIVE' : 'PULLED FROM FILE'}
        </span>
        <span className="text-xs font-bold text-[#141312]">
          {mode === 'put'
            ? `${code ?? 'Note'} stored in union folder`
            : `${code ?? 'Note'} ready for review`}
        </span>
      </div>
    </div>
  )
}
