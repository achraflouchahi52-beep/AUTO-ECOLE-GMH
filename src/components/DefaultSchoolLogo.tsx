import React from 'react';

interface DefaultSchoolLogoProps {
  className?: string;
  compact?: boolean;
}

export const DefaultSchoolLogo: React.FC<DefaultSchoolLogoProps> = ({
  className = 'w-full h-full',
  compact = false,
}) => {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="DRIVING SCHOOL"
    >
      {/* Steering Wheel */}
      <circle cx="100" cy="64" r="32" stroke="#1e64b4" strokeWidth="9" />
      <circle cx="100" cy="64" r="9" fill="#1e64b4" />
      <path d="M72 58H128" stroke="#1e64b4" strokeWidth="7" strokeLinecap="round" />
      <path d="M100 72V93" stroke="#1e64b4" strokeWidth="7" strokeLinecap="round" />

      {/* Left & Right Supportive Hands */}
      <path
        d="M55 68C52 84 62 104 88 112C72 104 66 90 68 74C68.5 68 62 62 55 68Z"
        fill="#272f3b"
      />
      <path
        d="M145 68C148 84 138 104 112 112C128 104 134 90 132 74C131.5 68 138 62 145 68Z"
        fill="#272f3b"
      />

      {/* Open Book Waves */}
      <path
        d="M42 124C64 113 85 115 100 124C115 115 136 113 158 124"
        stroke="#272f3b"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M48 135C68 126 86 127 100 135C114 127 132 126 152 135"
        stroke="#1e64b4"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {!compact && (
        <>
          <text
            x="100"
            y="167"
            textAnchor="middle"
            fill="#272f3b"
            fontFamily="Cairo, sans-serif"
            fontWeight="900"
            fontSize="27"
            letterSpacing="1.5"
          >
            DRIVING
          </text>
          <text
            x="100"
            y="190"
            textAnchor="middle"
            fill="#272f3b"
            fontFamily="Cairo, sans-serif"
            fontWeight="800"
            fontSize="18"
            letterSpacing="2.5"
          >
            SCHOOL
          </text>
        </>
      )}
    </svg>
  );
};
