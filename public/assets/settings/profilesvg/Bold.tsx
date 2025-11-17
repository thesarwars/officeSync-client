import * as React from "react";
const BoldSVGComponent = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M6.07898 11.6053H13.9737C15.0206 11.6053 16.0247 12.0211 16.7649 12.7614C17.5052 13.5017 17.9211 14.5057 17.9211 15.5526C17.9211 16.5995 17.5052 17.6036 16.7649 18.3438C16.0247 19.0841 15.0206 19.5 13.9737 19.5H6.07898V4.5H12.7895C13.7317 4.5 14.6353 4.87429 15.3016 5.54054C15.9678 6.20679 16.3421 7.11042 16.3421 8.05263C16.3421 8.99485 15.9678 9.89847 15.3016 10.5647C14.6353 11.231 13.7317 11.6053 12.7895 11.6053"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default BoldSVGComponent;
