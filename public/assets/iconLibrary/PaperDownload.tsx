import * as React from "react";
const PaperDownloadSVGComponent = ({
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
      d="M14.7367 2.7618H8.08471C6.00471 2.7538 4.30071 4.4108 4.25071 6.4908V17.2278C4.20571 19.3298 5.87371 21.0698 7.97471 21.1148C8.01171 21.1148 8.04871 21.1158 8.08471 21.1148H16.0727C18.1627 21.0408 19.8147 19.3188 19.8027 17.2278V8.0378L14.7367 2.7618Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.4749 2.7501V5.6591C14.4749 7.0791 15.6239 8.2301 17.0439 8.2341H19.7979"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.6419 15.9498V9.9088"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.2962 13.5944L11.6412 15.9494L13.9862 13.5944"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default PaperDownloadSVGComponent;
