import * as React from "react";
const OverviewSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M13.0967 13.5202H7.08008"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.0967 10.0309H7.08008"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.37591 6.55046H7.08008"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M13.2572 2.29199C13.2572 2.29199 6.85965 2.29533 6.84965 2.29533C4.54965 2.30949 3.12549 3.82283 3.12549 6.13116V13.7945C3.12549 16.1145 4.56049 17.6337 6.88049 17.6337C6.88049 17.6337 13.2772 17.6312 13.288 17.6312C15.588 17.617 17.013 16.1028 17.013 13.7945V6.13116C17.013 3.81116 15.5772 2.29199 13.2572 2.29199Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default OverviewSVGComponent;
