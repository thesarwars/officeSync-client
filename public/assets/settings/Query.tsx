import * as React from "react";
const QuerySVGComponent = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={40}
    height={40}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <rect x={0.5} y={0.5} width={39} height={39} rx={19.5} fill="white" />
    <rect x={0.5} y={0.5} width={39} height={39} rx={19.5} stroke="#E5E5E5" />
    <path
      d="M20.0682 22.625C20.0682 22.0225 20.5661 21.5488 21.1451 21.3823C22.7296 20.9265 23.8864 19.5097 23.8864 18.0227C23.8864 16.2152 22.1771 14.75 20.0682 14.75C17.9593 14.75 16.25 16.2152 16.25 18.0227"
      stroke="#09090B"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20 25.625C20.4142 25.625 20.75 25.2892 20.75 24.875C20.75 24.4608 20.4142 24.125 20 24.125C19.5858 24.125 19.25 24.4608 19.25 24.875C19.25 25.2892 19.5858 25.625 20 25.625Z"
      fill="#09090B"
    />
  </svg>
);
export default QuerySVGComponent;
