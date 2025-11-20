import * as React from "react";
const OffTrackSVGComponent = ({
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
    <rect x={2} y={2} width={20} height={20} rx={10} fill="#FECACA" />
    <path
      d="M6.72559 10.0352L10.2722 14.1178L13.8187 10.0352L17.2745 15.3516"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default OffTrackSVGComponent;
