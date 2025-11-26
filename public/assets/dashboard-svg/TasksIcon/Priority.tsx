import * as React from "react";
const PrioritySVGComponent = ({
  ...props
}: React.SVGProps<SVGSVGElement> & { color?: string }) => (
  <svg
    width={26}
    height={10}
    viewBox="0 0 26 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g filter="url(#filter0_d_8611_67261)">
      <path
        d="M8.45454 -6.66976e-05V1.09368H3.99999V-6.66976e-05H8.45454ZM14.894 -6.66976e-05V1.09368H10.4394V-6.66976e-05H14.894ZM21.3334 -6.66976e-05V1.09368H16.8789V-6.66976e-05H21.3334Z"
        fill="#09090B"
      />
    </g>
    <defs>
      <filter
        id="filter0_d_8611_67261"
        x={0}
        y={0}
        width={25.3334}
        height={9.09375}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={4} />
        <feGaussianBlur stdDeviation={2} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_8611_67261"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_8611_67261"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);
export default PrioritySVGComponent;
