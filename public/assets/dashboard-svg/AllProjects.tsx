import * as React from "react";
const AllProjectSVGComponent = (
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
      d="M2.8064 3.64258H21.1936V16.1793C21.1936 16.401 21.1055 16.6136 20.9488 16.7703C20.7921 16.927 20.5795 17.0151 20.3578 17.0151H16.1789C15.9572 17.0151 15.7447 16.927 15.5879 16.7703C15.4312 16.6136 15.3431 16.401 15.3431 16.1793V13.672H8.65687V19.5224C8.65687 19.7441 8.56882 19.9567 8.41208 20.1134C8.25534 20.2702 8.04275 20.3582 7.82109 20.3582H3.64218C3.42052 20.3582 3.20793 20.2702 3.05119 20.1134C2.89445 19.9567 2.8064 19.7441 2.8064 19.5224V3.64258Z"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.65687 10.3291H2.8064"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.65686 3.64258V13.672"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.3431 10.3291H21.1936"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.3431 3.64258V13.672"
      stroke={props.color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default AllProjectSVGComponent;
