import * as React from "react";
const CheckListSVGComponent = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_8623_54680)">
      <path
        d="M10 10H16.875"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 5H16.875"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 15H16.875"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.12504 5L4.37504 6.25L6.87504 3.75"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.12504 10L4.37504 11.25L6.87504 8.75"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.12504 15L4.37504 16.25L6.87504 13.75"
        stroke="black"
        strokeWidth={0.9375}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_8623_54680">
        <rect width={20} height={20} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default CheckListSVGComponent;
