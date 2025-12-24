import * as React from "react";
const ResourcesSVGComponent = ({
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
    <rect
      x={2}
      y={19}
      width={6}
      height={3}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x={8}
      y={19}
      width={8}
      height={3}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x={16}
      y={19}
      width={6}
      height={3}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x={5}
      y={15}
      width={7}
      height={4}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x={12}
      y={15}
      width={7}
      height={4}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x={9}
      y={11}
      width={6}
      height={4}
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.00391 7.19264L6.64286 7.81818L3.39286 11L2 9.63636L5.25 6.45455L6.00391 7.19264ZM6.00391 7.19264L7.10714 6L9.42857 6.45455L10.3571 5.54545M10.3571 5.54545L12.2143 7.36364L15 1L8.03571 3.27273L10.3571 5.54545Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ResourcesSVGComponent;
