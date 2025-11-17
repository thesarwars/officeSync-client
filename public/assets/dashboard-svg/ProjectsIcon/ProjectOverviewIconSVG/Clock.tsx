import * as React from "react";
const ClockSVGComponent = ({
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
      d="M17.7082 10.0013C17.7082 14.2588 14.2573 17.7096 9.99984 17.7096C5.74234 17.7096 2.2915 14.2588 2.2915 10.0013C2.2915 5.7438 5.74234 2.29297 9.99984 2.29297C14.2573 2.29297 17.7082 5.7438 17.7082 10.0013Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.8599 12.4534L9.71826 10.5792V6.54004"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ClockSVGComponent;
