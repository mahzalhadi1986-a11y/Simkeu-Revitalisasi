import React from 'react';

interface LogoKemdikdasmenProps {
  className?: string;
  size?: number | string;
}

export const LogoKemdikdasmen: React.FC<LogoKemdikdasmenProps> = ({
  className = 'w-16 h-16 sm:w-20 sm:h-20',
}) => {
  return (
    <img
      src="/logo-kemdikdasmen.svg"
      alt="Logo Kemdikdasmen Tut Wuri Handayani"
      className={`object-contain select-none print:max-w-none ${className}`}
      loading="eager"
    />
  );
};
