import * as React from "react";

const OfficeBagSVGComponent = ({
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
      d="M9.99626 13.8974V11.7832"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M15.1582 4.44238C16.5665 4.44238 17.6998 5.58405 17.6998 6.99238V9.85905C15.6498 11.059 12.9415 11.7841 9.9915 11.7841C7.0415 11.7841 4.3415 11.059 2.2915 9.85905V6.98405C2.2915 5.57572 3.43317 4.44238 4.8415 4.44238H15.1582Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.9129 4.43866V4.13366C12.9129 3.11699 12.0879 2.29199 11.0713 2.29199H8.92126C7.90459 2.29199 7.07959 3.11699 7.07959 4.13366V4.43866"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.31201 12.9023L2.46951 14.9932C2.57618 16.4023 3.75035 17.4915 5.16285 17.4915H14.8287C16.2412 17.4915 17.4153 16.4023 17.522 14.9932L17.6795 12.9023"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default OfficeBagSVGComponent;
