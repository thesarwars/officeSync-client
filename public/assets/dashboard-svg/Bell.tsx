import * as React from "react";
const BellSVGComponent = (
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10 14.8734C14.6994 14.8734 16.8734 14.2705 17.0834 11.8507C17.0834 9.43266 15.5676 9.58815 15.5676 6.62125C15.5676 4.30378 13.371 1.66699 10 1.66699C6.629 1.66699 4.43239 4.30378 4.43239 6.62125C4.43239 9.58815 2.91669 9.43266 2.91669 11.8507C3.12748 14.2796 5.3015 14.8734 10 14.8734Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.9906 17.3809C10.8539 18.6431 9.08052 18.6581 7.93286 17.3809"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default BellSVGComponent;
