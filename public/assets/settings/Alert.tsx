import * as React from "react";
const AlertSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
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
      d="M10.0001 2.29199C14.2567 2.29199 17.7084 5.74283 17.7084 10.0003C17.7084 14.257 14.2567 17.7087 10.0001 17.7087C5.74258 17.7087 2.29175 14.257 2.29175 10.0003C2.29175 5.74283 5.74258 2.29199 10.0001 2.29199Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.996 6.83691V10.5194"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.99583 13.1628H10.0042"
      stroke={props.color || "#71717A"}
      strokeWidth={1.66667}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default AlertSVGComponent;
