export const getColorClasses = (color: string) => {
  const colorMap: {
    [key: string]: {
      bg: string;
      border: string;
      text: string;
      dot: string;
      lengthbg: string;
    };
  } = {
    "bg-purple-500": {
      bg: "bg-purple-100",
      border: "border-purple-500",
      text: "text-purple-500",
      dot: "bg-purple-500",
      lengthbg: "bg-purple-200",
    },
    "bg-lime-500": {
      bg: "bg-lime-100",
      border: "border-lime-500",
      text: "text-lime-500",
      dot: "bg-lime-500",
      lengthbg: "bg-lime-200",
    },
    "bg-yellow-500": {
      bg: "bg-yellow-100",
      border: "border-yellow-500",
      text: "text-yellow-500",
      dot: "bg-yellow-500",
      lengthbg: "bg-yellow-200",
    },
    "bg-fuchsia-500": {
      bg: "bg-fuchsia-100",
      border: "border-fuchsia-500",
      text: "text-fuchsia-500",
      dot: "bg-fuchsia-500",
      lengthbg: "bg-fuchsia-200",
    },
    "bg-green-500": {
      bg: "bg-green-100",
      border: "border-green-500",
      text: "text-green-500",
      dot: "bg-green-500",
      lengthbg: "bg-green-200",
    },
    "bg-red-500": {
      bg: "bg-red-100",
      border: "border-red-500",
      text: "text-red-500",
      dot: "bg-red-500",
      lengthbg: "bg-red-200",
    },
  };
  return (
    colorMap[color] || {
      bg: "bg-gray-100",
      border: "border-gray-500",
      text: "text-gray-500",
      dot: "bg-gray-500",
      lengthbg: "bg-gray-200",
    }
  );
};
