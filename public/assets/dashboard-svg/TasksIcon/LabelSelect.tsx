import * as React from "react";
const LabelSelectSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M2.29736 11.9479H10.8362C10.9083 11.9479 10.9793 11.93 11.0429 11.896C11.1066 11.8619 11.1608 11.8127 11.2008 11.7527L13.7029 7.99983L11.2008 4.24697C11.1608 4.18695 11.1066 4.13774 11.0429 4.10369C10.9793 4.06964 10.9083 4.0518 10.8362 4.05176H2.29736L4.92941 7.99983L2.29736 11.9479Z"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default LabelSelectSVGComponent;
