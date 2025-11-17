import * as React from "react";
const TeamsSVGComponent = (
  props: React.SVGProps<SVGSVGElement> & { color?: string }
) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M7.99691 11.1181V9.42676"
      stroke={props.color || "#1E40AF"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12.1266 3.55371C13.2533 3.55371 14.1599 4.46704 14.1599 5.59371V7.88704C12.5199 8.84704 10.3533 9.42704 7.99325 9.42704C5.63325 9.42704 3.47325 8.84704 1.83325 7.88704V5.58704C1.83325 4.46038 2.74659 3.55371 3.87325 3.55371H12.1266Z"
      stroke={props.color || "#1E40AF"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.3302 3.55034V3.30634C10.3302 2.49301 9.67024 1.83301 8.85691 1.83301H7.13691C6.32357 1.83301 5.66357 2.49301 5.66357 3.30634V3.55034"
      stroke={props.color || "#1E40AF"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.84961 10.3223L1.97561 11.9949C2.06094 13.1223 3.00028 13.9936 4.13028 13.9936H11.8629C12.9929 13.9936 13.9323 13.1223 14.0176 11.9949L14.1436 10.3223"
      stroke={props.color || "#1E40AF"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default TeamsSVGComponent;
