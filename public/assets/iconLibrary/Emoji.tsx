import * as React from "react";
const EmojiSVGComponent = ({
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
      d="M12 20.7427C16.8284 20.7427 20.7427 16.8284 20.7427 12C20.7427 7.17155 16.8284 3.25732 12 3.25732C7.17155 3.25732 3.25732 7.17155 3.25732 12C3.25732 16.8284 7.17155 20.7427 12 20.7427Z"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.7215 11.2714C9.32505 11.2714 9.81433 10.7821 9.81433 10.1786C9.81433 9.57503 9.32505 9.08575 8.7215 9.08575C8.11794 9.08575 7.62866 9.57503 7.62866 10.1786C7.62866 10.7821 8.11794 11.2714 8.7215 11.2714Z"
      fill="black"
    />
    <path
      d="M15.2785 11.2714C15.8821 11.2714 16.3713 10.7821 16.3713 10.1786C16.3713 9.57503 15.8821 9.08575 15.2785 9.08575C14.6749 9.08575 14.1857 9.57503 14.1857 10.1786C14.1857 10.7821 14.6749 11.2714 15.2785 11.2714Z"
      fill="black"
    />
    <path
      d="M15.6427 14.1857C14.8869 15.4925 13.6183 16.3713 12 16.3713C10.3817 16.3713 9.11305 15.4925 8.35718 14.1857"
      stroke="black"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default EmojiSVGComponent;
