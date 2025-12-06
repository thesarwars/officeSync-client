import * as React from "react";
const SortSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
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
      d="M2.5 5.41667C2.5 3.22899 2.56023 2.5 10 2.5C17.4398 2.5 17.5 3.22899 17.5 5.41667V7.5H2.5V5.41667Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M2.5 15L2.5 12.5H10L10 17.5H6.25C2.48814 17.5 2.5 16.8752 2.5 15Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10 17.5L10 12.5H17.5L17.5 15C17.5 16.8752 17.5119 17.5 13.75 17.5H10Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M2.5 12.5L2.5 7.5H10V12.5H2.5Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10 12.5L10 7.5H17.5V12.5H10Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default SortSVGComponent;
