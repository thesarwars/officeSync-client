import * as React from "react";
const ClockSVGComponent = (
  props: React.SVGProps<SVGSVGElement> & { color?: string }
) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M9.99976 17.5002C13.6552 17.5002 16.6185 14.5369 16.6185 10.8814C16.6185 7.22601 13.6552 4.2627 9.99976 4.2627C6.34433 4.2627 3.38101 7.22601 3.38101 10.8814C3.38101 14.5369 6.34433 17.5002 9.99976 17.5002Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
    />
    <path
      d="M4.29354 2.5C3.65209 2.67179 3.06718 3.00945 2.59763 3.47901C2.12807 3.94856 1.79042 4.53347 1.61862 5.17492M15.7062 2.5C16.3476 2.67179 16.9325 3.00945 17.4021 3.47901C17.8716 3.94856 18.2093 4.53347 18.3811 5.17492M9.99985 7.09909V10.6448C9.99985 10.7753 10.1058 10.8812 10.2362 10.8812H12.8365"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default ClockSVGComponent;
