import * as React from "react";
const UnderlineSVGComponent = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M5.90479 20H18.0953"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.3333 4V11.619C17.3333 13.0335 16.7714 14.3901 15.7712 15.3903C14.771 16.3905 13.4144 16.9524 12 16.9524C10.5855 16.9524 9.22892 16.3905 8.22872 15.3903C7.22853 14.3901 6.66663 13.0335 6.66663 11.619V4"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default UnderlineSVGComponent;
