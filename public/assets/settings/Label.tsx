import * as React from "react";
const LabelSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M3.44586 17.9223H16.2541C16.3623 17.9223 16.4688 17.8955 16.5642 17.8445C16.6596 17.7934 16.741 17.7196 16.801 17.6295L20.5542 12.0002L16.801 6.37094C16.741 6.28092 16.6596 6.2071 16.5642 6.15602C16.4688 6.10495 16.3623 6.07819 16.2541 6.07812H3.44586L7.39394 12.0002L3.44586 17.9223Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default LabelSVGComponent;
