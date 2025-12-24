import * as React from "react";
const BookmarkSVGComponent = ({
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
      d="M19.7389 6.15364C19.7389 3.40276 17.8582 2.3 15.1504 2.3H8.79149C6.16693 2.3 4.20001 3.32757 4.20001 5.97018V20.694C4.20001 21.4198 4.98096 21.8769 5.61355 21.5221L11.9955 17.9421L18.3223 21.516C18.9559 21.8729 19.7389 21.4158 19.7389 20.689V6.15364Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.27118 9.02802H15.5895"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default BookmarkSVGComponent;
