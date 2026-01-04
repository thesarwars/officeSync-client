import * as React from "react";
const FolderSVGComponent = ({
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
      d="M21.4189 15.7321C21.4189 19.3101 19.3099 21.4191 15.7319 21.4191H7.94989C4.36289 21.4191 2.24989 19.3101 2.24989 15.7321V7.9321C2.24989 4.3591 3.56389 2.2501 7.14289 2.2501H9.14289C9.86089 2.2511 10.5369 2.5881 10.9669 3.1631L11.8799 4.3771C12.3119 4.9511 12.9879 5.2891 13.7059 5.2901H16.5359C20.1229 5.2901 21.4469 7.1161 21.4469 10.7671L21.4189 15.7321Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.48099 14.463H16.216"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default FolderSVGComponent;
