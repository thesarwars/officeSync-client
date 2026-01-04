import * as React from "react";
const ReminderSVGComponent = ({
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
      d="M11.9998 21C16.3863 21 19.9422 17.444 19.9422 13.0575C19.9422 8.67097 16.3863 5.11499 11.9998 5.11499C7.61323 5.11499 4.05725 8.67097 4.05725 13.0575C4.05725 17.444 7.61323 21 11.9998 21Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
    />
    <path
      d="M5.15229 3C4.38255 3.20615 3.68066 3.61134 3.11719 4.17481C2.55372 4.73828 2.14854 5.44017 1.94238 6.2099M18.8474 3C19.6172 3.20615 20.3191 3.61134 20.8825 4.17481C21.446 4.73828 21.8512 5.44017 22.0573 6.2099M11.9999 8.5189V12.7738C11.9999 12.9304 12.1269 13.0575 12.2835 13.0575H15.4038"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default ReminderSVGComponent;
