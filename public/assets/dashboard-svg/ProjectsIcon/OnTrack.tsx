import * as React from "react";
const OnTrackSVGComponent = ({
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
    <rect x={2} y={2} width={20} height={20} rx={10} fill="#BBF7D0" />
    <path
      d="M6.72559 14.6581L10.2722 10.5755L13.8187 14.6581L17.2745 9.3418"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default OnTrackSVGComponent;
