import * as React from "react";
const CalenderDateSVGComponent = (
  props: React.SVGProps<SVGSVGElement> & { color?: string }
) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M19.4605 4.54004H4.53974C4.12771 4.54004 3.7937 4.87405 3.7937 5.28608V20.2068C3.7937 20.6189 4.12771 20.9529 4.53974 20.9529H19.4605C19.8725 20.9529 20.2065 20.6189 20.2065 20.2068V5.28608C20.2065 4.87405 19.8725 4.54004 19.4605 4.54004Z"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.4763 3.04785V6.032"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.52393 3.04785V6.032"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.7937 9.0166H20.2065"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.2382 14.9844H9.76196"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 12.7461V17.2223"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default CalenderDateSVGComponent;
