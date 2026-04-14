import React from 'react';

const DirhamSymbol: React.FC = () => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block"
    >
      <path
        d="M 50 20 C 50 20 150 20 150 70 C 150 120 50 120 50 170 C 50 170 150 170 150 170"
        stroke="currentColor"
        strokeWidth="15"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="40"
        y1="80"
        x2="160"
        y2="80"
        stroke="currentColor"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <line
        x1="40"
        y1="110"
        x2="160"
        y2="110"
        stroke="currentColor"
        strokeWidth="15"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default DirhamSymbol;
