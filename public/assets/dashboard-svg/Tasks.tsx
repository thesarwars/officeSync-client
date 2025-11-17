import * as React from "react";
const TasksSVGComponent = ({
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
      d="M15.802 8.19806H20.3643V20.3643H8.19812V15.8019"
      stroke={color || "#71717A"}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.8019 15.8018H3.63568V3.63556H15.8019V15.8018Z"
      stroke={color || "#71717A"}
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TasksSVGComponent;
