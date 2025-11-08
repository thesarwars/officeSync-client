import * as React from "react";
const TeamsSVGComponent = (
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
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.59151 15.207C13.2805 15.207 16.4335 15.766 16.4335 17.999C16.4335 20.232 13.3015 20.807 9.59151 20.807C5.90151 20.807 2.74951 20.253 2.74951 18.019C2.74951 15.785 5.88051 15.207 9.59151 15.207Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.59151 12.02C7.16951 12.02 5.20551 10.057 5.20551 7.635C5.20551 5.213 7.16951 3.25 9.59151 3.25C12.0125 3.25 13.9765 5.213 13.9765 7.635C13.9855 10.048 12.0355 12.011 9.62251 12.02H9.59151Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.4831 10.8823C18.0841 10.6573 19.3171 9.28326 19.3201 7.62026C19.3201 5.98126 18.1251 4.62126 16.5581 4.36426"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.5954 14.7324C20.1464 14.9634 21.2294 15.5074 21.2294 16.6274C21.2294 17.3984 20.7194 17.8984 19.8954 18.2114"
      stroke={props.color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TeamsSVGComponent;
