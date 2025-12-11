import * as React from "react";
const TimeSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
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
      d="M17.7087 9.99935C17.7087 14.2568 14.2578 17.7077 10.0003 17.7077C5.74283 17.7077 2.29199 14.2568 2.29199 9.99935C2.29199 5.74185 5.74283 2.29102 10.0003 2.29102C14.2578 2.29102 17.7087 5.74185 17.7087 9.99935Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.8594 12.4524L9.71777 10.5782V6.53906"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TimeSVGComponent;
