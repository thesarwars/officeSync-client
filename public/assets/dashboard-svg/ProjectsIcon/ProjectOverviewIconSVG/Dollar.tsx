import * as React from "react";
const DollarSVGComponent = ({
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
    <g clipPath="url(#clip0_8663_15151)">
      <path
        d="M10 5.625V6.875"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 13.125V14.375"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.0001 18.2199C14.5398 18.2199 18.2199 14.5398 18.2199 10.0001C18.2199 5.46041 14.5398 1.78027 10.0001 1.78027C5.46041 1.78027 1.78027 5.46041 1.78027 10.0001C1.78027 14.5398 5.46041 18.2199 10.0001 18.2199Z"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.94524 13.425H11.0277C11.4818 13.425 11.9174 13.2446 12.2386 12.9235C12.5597 12.6023 12.7401 12.1667 12.7401 11.7126C12.7401 11.2584 12.5597 10.8228 12.2386 10.5017C11.9174 10.1805 11.4818 10.0001 11.0277 10.0001H8.97271C8.51854 10.0001 8.08297 9.8197 7.76182 9.49855C7.44067 9.1774 7.26025 8.74183 7.26025 8.28766C7.26025 7.83348 7.44067 7.39791 7.76182 7.07676C8.08297 6.75561 8.51854 6.5752 8.97271 6.5752H12.0551"
        stroke={color || "#71717A"}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_8663_15151">
        <rect width={20} height={20} fill="white" />
      </clipPath>
    </defs>
  </svg>
);
export default DollarSVGComponent;
