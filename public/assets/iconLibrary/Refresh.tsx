import * as React from "react";
const RefreshSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_11162_46681)">
      <path
        d="M8.25 9H3.75V4.5"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.75 9.00013L6.40125 6.34888C7.93666 4.81353 10.0154 3.94539 12.1868 3.93276C14.3581 3.92012 16.4468 4.764 18 6.28138"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.75 15H20.25V19.5"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.25 15L17.5988 17.6512C16.0633 19.1866 13.9846 20.0547 11.8132 20.0674C9.64193 20.08 7.55317 19.2361 6 17.7188"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_11162_46681">
        <rect width={24} height={24} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default RefreshSVGComponent;
