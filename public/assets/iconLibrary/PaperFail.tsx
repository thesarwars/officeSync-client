import * as React from "react";
const PaperFailSVGComponent = ({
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
      d="M14.7372 2.7619H7.97918C5.91918 2.7619 4.25018 4.4319 4.25018 6.4909V17.3399C4.26218 19.4389 5.97318 21.1299 8.07218 21.1169C8.11218 21.1169 8.15118 21.1159 8.19018 21.1149H16.0732C18.1412 21.0939 19.8062 19.4089 19.8022 17.3399V8.0399L14.7372 2.7619Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.474 2.7502V5.6592C14.474 7.0792 15.622 8.2302 17.042 8.2342H19.797"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.5761 14.6481L10.1101 11.1821"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.1112 14.6481L13.5772 11.1821"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default PaperFailSVGComponent;
