import * as React from "react";
const AssignedLeadSVGComponent = ({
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
      d="M9.99923 12.5284C11.845 12.5284 13.3412 11.1131 13.3412 9.36721C13.3412 7.62135 11.845 6.20605 9.99923 6.20605C8.15349 6.20605 6.65723 7.62135 6.65723 9.36721C6.65723 11.1131 8.15349 12.5284 9.99923 12.5284Z"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.99414 2.65039C9.30915 2.32747 10.6895 2.32747 12.0045 2.65039"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.27051 7.96901C2.63258 6.73065 3.32275 5.60017 4.27571 4.68457"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.0045 17.3496C10.6895 17.6725 9.30915 17.6725 7.99414 17.3496"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.7236 4.68359C16.6768 5.59964 17.367 6.73069 17.7288 7.96961"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.7296 12.0312C17.3203 13.4229 16.4994 14.675 15.3635 15.6405C14.8606 14.7035 14.0932 13.9166 13.1465 13.3669C12.1997 12.8172 11.1105 12.5263 9.99958 12.5263C8.88868 12.5263 7.79948 12.8172 6.85271 13.3669C5.90593 13.9166 5.13857 14.7035 4.63567 15.6405C3.49979 14.675 2.67891 13.4229 2.26953 12.0312"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default AssignedLeadSVGComponent;
