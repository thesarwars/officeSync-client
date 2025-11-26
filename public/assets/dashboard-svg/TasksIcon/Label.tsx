import * as React from "react";
const LabelSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={22}
    height={22}
    viewBox="0 0 22 22"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M14.3895 11.4167C14.4968 11.7728 14.5511 12.1428 14.5508 12.5147C14.5508 14.6125 12.8476 16.3156 10.7499 16.3156C8.65212 16.3156 6.94898 14.6125 6.94898 12.5147C6.94864 12.1428 7.00299 11.7728 7.11028 11.4167"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.9851 11.4167V13.6127L17.2054 13.8352C17.0344 14.6737 16.7041 15.4545 16.2474 16.1445L17.3494 17.5615L15.7966 19.1143L14.3796 18.0122C13.6897 18.469 12.9089 18.7994 12.0703 18.9702L11.8478 20.75H9.65173L9.42924 18.9703C8.59071 18.7994 7.80989 18.469 7.11989 18.0123L5.70295 19.1144L4.1501 17.5615L5.25218 16.1446C4.79544 15.4547 4.46504 14.6738 4.29418 13.8352L2.51447 13.6128V11.4167"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.0833 11.335L19.4167 8.08335H2.08335L1.41665 11.335M0.75 11.3758H20.75M12.75 3.41665V0.75H8.75V3.41665M2.86082 8.08335C3.38576 4.96073 5.72196 2.44959 8.75 1.66914M12.75 1.66914C15.778 2.44959 18.1142 4.96073 18.6392 8.08335"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default LabelSVGComponent;
