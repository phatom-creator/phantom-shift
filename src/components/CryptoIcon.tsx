import React from 'react';

interface CryptoIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  strokeWidth?: number;
}

export function CryptoIcon({
  className = 'w-5 h-5',
  strokeWidth = 2,
  ...props
}: CryptoIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Anel externo da moeda com acabamento refinado */}
      <circle cx="12" cy="12" r="9.25" />
      {/* Núcleo facetado criptográfico inspirado em nós de consenso */}
      <path d="M12 5.5L16.5 12L12 18.5L7.5 12Z" />
      <path d="M7.5 12H16.5" strokeWidth={strokeWidth * 0.85} />
      {/* Vértice central do token */}
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}
