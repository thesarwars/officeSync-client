import * as React from "react";
const GridSVGComponent = ({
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
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 8C3 4.2497 3.02811 3 6.5 3C9.97189 3 10 4.2497 10 8C10 11.7503 10.0111 13 6.5 13C2.98893 13 3 11.7503 3 8Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 5.5C14 3.62485 14.0281 3 17.5 3C20.9719 3 21 3.62485 21 5.5C21 7.37515 21.0111 8 17.5 8C13.9889 8 14 7.37515 14 5.5Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 18.5C3 16.6248 3.02811 16 6.5 16C9.97189 16 10 16.6248 10 18.5C10 20.3752 10.0111 21 6.5 21C2.98893 21 3 20.3752 3 18.5Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M14 16C14 12.2497 14.0281 11 17.5 11C20.9719 11 21 12.2497 21 16C21 19.7503 21.0111 21 17.5 21C13.9889 21 14 19.7503 14 16Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default GridSVGComponent;
