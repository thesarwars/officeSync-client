import * as React from "react";
const LabelTagSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M2.37031 9.87031C2.25332 9.75319 2.18758 9.59445 2.1875 9.42891V2.1875H9.42891C9.59445 2.18758 9.75319 2.25332 9.87031 2.37031L17.6297 10.1297C17.7468 10.2469 17.8126 10.4058 17.8126 10.5715C17.8126 10.7372 17.7468 10.8961 17.6297 11.0133L11.0156 17.6297C10.8984 17.7468 10.7395 17.8126 10.5738 17.8126C10.4081 17.8126 10.2492 17.7468 10.132 17.6297L2.37031 9.87031Z"
      stroke={props.color || "black"}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.625 6.5625C6.14277 6.5625 6.5625 6.14277 6.5625 5.625C6.5625 5.10723 6.14277 4.6875 5.625 4.6875C5.10723 4.6875 4.6875 5.10723 4.6875 5.625C4.6875 6.14277 5.10723 6.5625 5.625 6.5625Z"
      fill={props.color || "black"}
    />
  </svg>
);
export default LabelTagSVGComponent;
