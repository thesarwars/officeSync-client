import * as React from "react";
const PaperUploadSVGComponent = ({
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
      d="M14.7366 2.7618H8.08458C6.00458 2.7538 4.30058 4.4108 4.25058 6.4908V17.2278C4.20558 19.3298 5.87358 21.0698 7.97458 21.1148C8.01158 21.1148 8.04858 21.1158 8.08458 21.1148H16.0726C18.1626 21.0408 19.8146 19.3188 19.8026 17.2278V8.0378L14.7366 2.7618Z"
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
      d="M11.6409 9.9088V15.9498"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.9866 12.2643L11.6416 9.9093L9.29657 12.2643"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default PaperUploadSVGComponent;
