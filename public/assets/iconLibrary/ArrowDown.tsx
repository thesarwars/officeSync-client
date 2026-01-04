import * as React from "react";
const ArrowDownSVGComponent = ({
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
      d="M12.2744 19.75V4.75"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.2988 13.7002L12.2748 19.7502L6.24976 13.7002"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ArrowDownSVGComponent;
