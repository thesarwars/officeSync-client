import * as React from "react";
const FlagSVGComponent = ({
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
      d="M4.5 21V5.25"
      stroke={color || "#71717A"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.5 16.5C10.5 11.3034 15 21.6966 21 16.5V5.25C15 10.4466 10.5 0.0534338 4.5 5.25"
      stroke={color || "#71717A"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default FlagSVGComponent;
