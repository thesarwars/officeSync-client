import * as React from "react";
const ProjectsSVGComponent = ({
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
      d="M2.8064 3.64218H21.1936V16.1789C21.1936 16.4006 21.1055 16.6132 20.9488 16.7699C20.7921 16.9266 20.5795 17.0147 20.3578 17.0147H16.1789C15.9572 17.0147 15.7447 16.9266 15.5879 16.7699C15.4312 16.6132 15.3431 16.4006 15.3431 16.1789V13.6716H8.65687V19.522C8.65687 19.7437 8.56882 19.9563 8.41208 20.113C8.25534 20.2698 8.04275 20.3578 7.82109 20.3578H3.64218C3.42052 20.3578 3.20793 20.2698 3.05119 20.113C2.89445 19.9563 2.8064 19.7437 2.8064 19.522V3.64218Z"
      stroke={color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.65687 10.3284H2.8064"
      stroke={color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.65686 3.64218V13.6716"
      stroke={color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.3431 10.3284H21.1936"
      stroke={color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.3431 3.64218V13.6716"
      stroke={color || "#71717A"}
      strokeWidth={1.25367}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default ProjectsSVGComponent;
