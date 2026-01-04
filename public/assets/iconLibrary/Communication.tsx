import * as React from "react";
const CommunicationSVGComponent = ({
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
      d="M21.3592 12.2884H14.9139V10.3548C14.9139 8.57502 16.3567 7.13217 18.1365 7.13217C19.9163 7.13217 21.3592 8.57502 21.3592 10.3548V12.2884Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M20.0685 3.90869C20.0685 4.97659 19.2028 5.84229 18.1349 5.84229C17.067 5.84229 16.2013 4.97659 16.2013 3.90869C16.2013 2.84079 17.067 1.9751 18.1349 1.9751C19.2028 1.9751 20.0685 2.84079 20.0685 3.90869Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M9.75592 22.6863H3.31061V20.7527C3.31061 18.9729 4.75346 17.53 6.53326 17.53C8.31307 17.53 9.75592 18.9729 9.75592 20.7527V22.6863Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M8.46497 14.3074C8.46497 15.3753 7.59927 16.241 6.53137 16.241C5.46347 16.241 4.59778 15.3753 4.59778 14.3074C4.59778 13.2395 5.46347 12.3738 6.53137 12.3738C7.59927 12.3738 8.46497 13.2395 8.46497 14.3074Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M18.7794 15.8969V18.4751C18.7794 19.8989 17.6251 21.0532 16.2013 21.0532H12.9786"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M5.89124 9.75406V7.17593C5.89124 5.75208 7.0455 4.59781 8.46936 4.59781H11.692"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M13.6258 19.7644L12.3367 21.0535"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M13.6258 22.3398L12.3367 21.0508"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M11.0431 3.30753L12.3322 4.59659"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
    <path
      d="M11.0431 5.88379L12.3322 4.59473"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeMiterlimit={10}
      strokeLinecap="square"
    />
  </svg>
);
export default CommunicationSVGComponent;
