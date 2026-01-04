import * as React from "react";
const EngineeringSVGComponent = ({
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
      d="M15.6395 12.6667C15.7468 13.0228 15.8011 13.3928 15.8008 13.7647C15.8008 15.8625 14.0976 17.5656 11.9999 17.5656C9.90212 17.5656 8.19898 15.8625 8.19898 13.7647C8.19864 13.3928 8.25299 13.0228 8.36028 12.6667"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.2351 12.6667V14.8627L18.4554 15.0852C18.2844 15.9237 17.9541 16.7045 17.4974 17.3945L18.5994 18.8115L17.0466 20.3643L15.6296 19.2622C14.9397 19.719 14.1589 20.0494 13.3203 20.2202L13.0978 22H10.9017L10.6792 20.2203C9.84071 20.0494 9.05989 19.719 8.36989 19.2623L6.95295 20.3644L5.4001 18.8115L6.50218 17.3946C6.04544 16.7047 5.71504 15.9238 5.54418 15.0852L3.76447 14.8628V12.6667"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.3333 12.585L20.6667 9.33335H3.33335L2.66665 12.585M2 12.6258H22M14 4.66665V2H10V4.66665M4.11082 9.33335C4.63576 6.21074 6.97196 3.69959 10 2.91914M14 2.91914C17.028 3.69959 19.3642 6.21074 19.8892 9.33335"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default EngineeringSVGComponent;
