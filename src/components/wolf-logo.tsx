"use client";

import React from "react";

interface WolfLogoProps {
  size?: number;
  className?: string;
}

export const WolfLogo = ({ size = 48, className = "" }: WolfLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="BookingWolf Logo"
    >
      {/* White background circle for visibility */}
      <circle cx="50" cy="50" r="48" fill="white" />

      {/* Main Body/Head - Howling left */}
      <path
        d="M25 30 
           C 25 30, 45 40, 50 45 
           C 50 45, 50 55, 52 60 
           C 48 75, 40 85, 45 95 
           L 80 95 
           C 90 85, 95 65, 85 45 
           L 90 20 
           L 70 35 
           C 60 30, 40 25, 25 30 Z"
        fill="#8968D8"
        stroke="#6B4FCF"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* White Chest/Neck Patch */}
      <path
        d="M55 65 
           C 55 65, 65 60, 75 65 
           C 80 75, 75 85, 70 90 
           C 60 90, 50 80, 55 65 Z"
        fill="#E6D9F2"
        opacity="0.9"
      />

      {/* Nose Tip */}
      <circle cx="25" cy="30" r="4" fill="#2D2A3E" />

      {/* Closed Happy Eye */}
      <path
        d="M55 42 Q 60 38, 65 42"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
};
