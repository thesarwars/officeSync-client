import * as React from "react";
const RemainderSVGComponent = ({
  color,
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M8.99984 15.7497C12.2897 15.7497 14.9567 13.0827 14.9567 9.79281C14.9567 6.50292 12.2897 3.83594 8.99984 3.83594C5.70995 3.83594 3.04297 6.50292 3.04297 9.79281C3.04297 13.0827 5.70995 15.7497 8.99984 15.7497Z"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
    />
    <path
      d="M3.86446 2.25C3.28716 2.40462 2.76074 2.7085 2.33814 3.1311C1.91553 3.55371 1.61165 4.08013 1.45703 4.65743M14.1358 2.25C14.7131 2.40462 15.2395 2.7085 15.6621 3.1311C16.0847 3.55371 16.3886 4.08013 16.5432 4.65743M9.00014 6.38918V9.58036C9.00014 9.6978 9.09545 9.79311 9.21288 9.79311H11.5531"
      stroke={color || "#09090B"}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);
export default RemainderSVGComponent;
