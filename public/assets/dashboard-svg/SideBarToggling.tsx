import * as React from "react";
const SideBarTogglingSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M10.5 3V13H13.5C13.7761 13 14 12.7761 14 12.5V3.5C14 3.22386 13.7761 3 13.5 3H10.5Z"
      fill={props.color || "#09090B"}
    />
    <path
      d="M13.5 3H2.5C2.22386 3 2 3.22386 2 3.5V12.5C2 12.7761 2.22386 13 2.5 13H13.5M13.5 3C13.7761 3 14 3.22386 14 3.5V12.5C14 12.7761 13.7761 13 13.5 13M13.5 3H10.5V13H13.5"
      stroke={props.color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default SideBarTogglingSVGComponent;
