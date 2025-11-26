import * as React from "react";
const RightSVGComponent = ({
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.99984 17.709C14.2565 17.709 17.7082 14.2582 17.7082 10.0007C17.7082 5.74398 14.2565 2.29232 9.99984 2.29232C5.74317 2.29232 2.2915 5.74398 2.2915 10.0007C2.2915 14.2582 5.74317 17.709 9.99984 17.709Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.0332 10.0009L9.01154 11.9784L12.9665 8.02344"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default RightSVGComponent;
