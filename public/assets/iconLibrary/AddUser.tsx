import * as React from "react";
const AddUserSVGComponent = ({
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
      d="M9.87657 15.2062C6.03257 15.2062 2.74957 15.7872 2.74957 18.1152C2.74957 20.4432 6.01257 21.0452 9.87657 21.0452C13.7216 21.0452 17.0036 20.4632 17.0036 18.1362C17.0036 15.8092 13.7416 15.2062 9.87657 15.2062Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.8766 11.8859C12.3996 11.8859 14.4446 9.84089 14.4446 7.31789C14.4446 4.79489 12.3996 2.74989 9.8766 2.74989C7.3546 2.74989 5.3096 4.79489 5.3096 7.31789C5.3006 9.83189 7.3306 11.8769 9.8456 11.8859H9.8766Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.2037 8.6691V12.6791"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.2495 10.674H17.1595"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default AddUserSVGComponent;
