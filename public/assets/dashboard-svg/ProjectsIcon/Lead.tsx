import * as React from "react";
const LeadSVGComponent = (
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
      d="M11.9999 15.035C14.2148 15.035 16.0103 13.3367 16.0103 11.2416C16.0103 9.1466 14.2148 7.44824 11.9999 7.44824C9.78502 7.44824 7.9895 9.1466 7.9895 11.2416C7.9895 13.3367 9.78502 15.035 11.9999 15.035Z"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.59375 3.18027C11.1718 2.79277 12.8282 2.79277 14.4062 3.18027"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.72485 9.56242C3.15934 8.07639 3.98755 6.71981 5.1311 5.62109"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.4062 20.8193C12.8282 21.2068 11.1718 21.2068 9.59375 20.8193"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.8689 5.62012C20.0127 6.71937 20.841 8.07663 21.2751 9.56334"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.276 14.4375C20.7847 16.1074 19.7997 17.61 18.4366 18.7686C17.8332 17.6443 16.9123 16.6999 15.7762 16.0403C14.6401 15.3807 13.333 15.0315 11.9999 15.0315C10.6669 15.0315 9.35982 15.3807 8.22369 16.0403C7.08756 16.6999 6.16672 17.6443 5.56324 18.7686C4.20019 17.61 3.21514 16.1074 2.72388 14.4375"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default LeadSVGComponent;
