import * as React from "react";
const NoteSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M6.6665 1.66699V4.16699"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.3335 1.66699V4.16699"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.8335 9.16699H12.5002"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.8335 12.5H10.0002"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.5 18.3337H7.5C3.33333 18.3337 2.5 16.617 2.5 13.1837V8.04199C2.5 4.12533 3.89167 3.07533 6.66667 2.91699H13.3333C16.1083 3.06699 17.5 4.12533 17.5 8.04199V13.3337"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.5 13.333L12.5 18.333V15.833C12.5 14.1663 13.3333 13.333 15 13.333H17.5Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default NoteSVGComponent;
