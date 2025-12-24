import * as React from "react";
const HamburgarMenuSVGComponent = ({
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
      d="M5.52191 6.66412H18.4781"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M5.52191 12H18.4781"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <path
      d="M5.52191 17.3359H18.4781"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default HamburgarMenuSVGComponent;
