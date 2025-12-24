import * as React from "react";
const QuerySVGComponent = ({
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
      d="M12.0909 15.5C12.0909 14.6967 12.7548 14.0651 13.5269 13.843C15.6394 13.2354 17.1818 11.3463 17.1818 9.36364C17.1818 6.95364 14.9027 5 12.0909 5C9.27909 5 7 6.95364 7 9.36364"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 19.5C12.5523 19.5 13 19.0523 13 18.5C13 17.9477 12.5523 17.5 12 17.5C11.4477 17.5 11 17.9477 11 18.5C11 19.0523 11.4477 19.5 12 19.5Z"
      fill="black"
    />
  </svg>
);
export default QuerySVGComponent;
