import * as React from "react";
const ArrowReturnLeftSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M5.62412 10.6887L2.24805 7.31259L5.62412 3.93652"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.7523 14.0646C15.7523 12.2739 15.0409 10.5564 13.7747 9.29016C12.5084 8.02388 10.791 7.3125 9.00018 7.3125H2.24805"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ArrowReturnLeftSVGComponent;
