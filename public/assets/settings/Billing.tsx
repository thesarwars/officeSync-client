import * as React from "react";
const BillingSVGComponent = (props: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_10770_8611)">
      <path
        d="M12 6.75V8.25"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.75V17.25"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 21.8643C17.4476 21.8643 21.8638 17.4481 21.8638 12.0005C21.8638 6.55288 17.4476 2.13672 12 2.13672C6.55239 2.13672 2.13623 6.55288 2.13623 12.0005C2.13623 17.4481 6.55239 21.8643 12 21.8643Z"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.53405 16.1095H13.233C13.778 16.1095 14.3007 15.893 14.686 15.5076C15.0714 15.1222 15.2879 14.5995 15.2879 14.0545C15.2879 13.5095 15.0714 12.9868 14.686 12.6014C14.3007 12.2161 13.778 11.9996 13.233 11.9996H10.767C10.222 11.9996 9.69933 11.783 9.31395 11.3977C8.92857 11.0123 8.71207 10.4896 8.71207 9.9446C8.71207 9.39959 8.92857 8.87691 9.31395 8.49153C9.69933 8.10615 10.222 7.88965 10.767 7.88965H14.4659"
        stroke={props.color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_10770_8611">
        <rect width={24} height={24} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default BillingSVGComponent;
