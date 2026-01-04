import * as React from "react";
const ProfileTwoSVGComponent = ({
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
      d="M12 15.0347C14.2149 15.0347 16.0104 13.3363 16.0104 11.2413C16.0104 9.14629 14.2149 7.44794 12 7.44794C9.78514 7.44794 7.98962 9.14629 7.98962 11.2413C7.98962 13.3363 9.78514 15.0347 12 15.0347Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.59375 3.1804C11.1718 2.7929 12.8282 2.7929 14.4062 3.1804"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.72498 9.56278C3.15946 8.07676 3.98767 6.72018 5.13122 5.62146"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.4062 20.8196C12.8282 21.2071 11.1718 21.2071 9.59375 20.8196"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.8689 5.62048C20.0127 6.71974 20.841 8.077 21.2751 9.5637"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.2761 14.4373C20.7849 16.1072 19.7998 17.6098 18.4368 18.7684C17.8333 17.644 16.9124 16.6997 15.7763 16.0401C14.6402 15.3804 13.3331 15.0313 12.0001 15.0313C10.667 15.0313 9.35994 15.3804 8.22381 16.0401C7.08768 16.6997 6.16684 17.644 5.56336 18.7684C4.20031 17.6098 3.21526 16.1072 2.724 14.4373"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ProfileTwoSVGComponent;
