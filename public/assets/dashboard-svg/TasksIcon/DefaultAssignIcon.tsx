import * as React from "react";
const DefaultAssignSVGComponent = ({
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
      d="M12.0001 15.035C14.215 15.035 16.0106 13.3367 16.0106 11.2416C16.0106 9.1466 14.215 7.44824 12.0001 7.44824C9.78526 7.44824 7.98975 9.1466 7.98975 11.2416C7.98975 13.3367 9.78526 15.035 12.0001 15.035Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.59375 3.18027C11.1718 2.79277 12.8282 2.79277 14.4062 3.18027"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.7251 9.56242C3.15958 8.07639 3.98779 6.71981 5.13134 5.62109"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.4062 20.8193C12.8282 21.2068 11.1718 21.2068 9.59375 20.8193"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.8691 5.62012C20.013 6.71937 20.8412 8.07663 21.2754 9.56334"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.2762 14.4375C20.785 16.1074 19.7999 17.61 18.4369 18.7686C17.8334 17.6443 16.9126 16.6999 15.7764 16.0403C14.6403 15.3807 13.3333 15.0315 12.0002 15.0315C10.6671 15.0315 9.36006 15.3807 8.22393 16.0403C7.0878 16.6999 6.16696 17.6443 5.56349 18.7686C4.20043 17.61 3.21538 16.1074 2.72412 14.4375"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default DefaultAssignSVGComponent;
