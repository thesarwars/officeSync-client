import * as React from "react";
const InboxSVGComponent = (
  props: React.SVGProps<SVGSVGElement> & { color?: string }
) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_10770_869)">
      <path
        d="M19.4824 4.22461H4.48236C4.06815 4.22461 3.73236 4.5604 3.73236 4.97461V19.9746C3.73236 20.3888 4.06815 20.7246 4.48236 20.7246H19.4824C19.8966 20.7246 20.2324 20.3888 20.2324 19.9746V4.97461C20.2324 4.5604 19.8966 4.22461 19.4824 4.22461Z"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.73236 15.4746H7.17205C7.3707 15.4747 7.56119 15.5536 7.70174 15.694L9.51299 17.5052C9.65353 17.6456 9.84403 17.7245 10.0427 17.7246H13.922C14.1207 17.7245 14.3112 17.6456 14.4517 17.5052L16.263 15.694C16.4035 15.5536 16.594 15.4747 16.7927 15.4746H20.2324"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_10770_869">
        <rect width={24} height={24} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default InboxSVGComponent;
