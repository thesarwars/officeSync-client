import * as React from "react";
const TimeSquareSVGComponent = ({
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16.3347 2.7502H7.66567C4.64467 2.7502 2.75067 4.8892 2.75067 7.9162V16.0842C2.75067 19.1112 4.63467 21.2502 7.66567 21.2502H16.3337C19.3647 21.2502 21.2507 19.1112 21.2507 16.0842V7.9162C21.2507 4.8892 19.3647 2.7502 16.3347 2.7502Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.3912 14.0177L12.0002 11.9947V7.6337"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TimeSquareSVGComponent;
