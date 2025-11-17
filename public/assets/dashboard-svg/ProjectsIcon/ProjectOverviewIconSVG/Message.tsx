import * as React from "react";
const MessageSVGComponent = ({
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
      d="M3.52734 16.7273C3.43631 16.8039 3.32531 16.8529 3.20739 16.8686C3.08947 16.8843 2.96952 16.866 2.86164 16.8159C2.75376 16.7657 2.66242 16.6859 2.59836 16.5856C2.5343 16.4854 2.50018 16.369 2.5 16.25V3.75C2.5 3.58424 2.56585 3.42527 2.68306 3.30806C2.80027 3.19085 2.95924 3.125 3.125 3.125H16.875C17.0408 3.125 17.1997 3.19085 17.3169 3.30806C17.4342 3.42527 17.5 3.58424 17.5 3.75V13.75C17.5 13.9158 17.4342 14.0747 17.3169 14.1919C17.1997 14.3092 17.0408 14.375 16.875 14.375H6.25L3.52734 16.7273Z"
      stroke={color || "#71717A"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default MessageSVGComponent;
