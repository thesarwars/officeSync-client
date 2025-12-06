// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useState, useRef, useEffect } from "react";

// interface DropdownOption {
//   value: any;
//   label: string;
//   icon?: React.ReactNode;
//   component?: React.ComponentType;
// }

// interface DropdownFieldProps {
//   value: any;
//   options: DropdownOption[];
//   onSelect: (value: any) => void;
//   placeholder?: string;
//   renderButton?: (value: any, placeholder?: string) => React.ReactNode;
//   className?: string;
// }

// const DropdownField: React.FC<DropdownFieldProps> = ({
//   value,
//   options,
//   onSelect,
//   placeholder = "Select...",
//   renderButton,
//   className = "",
// }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target as Node)
//       ) {
//         setIsOpen(false);
//       }
//     };

//     if (isOpen) {
//       document.addEventListener("mousedown", handleClickOutside);
//       return () =>
//         document.removeEventListener("mousedown", handleClickOutside);
//     }
//   }, [isOpen]);

//   const handleSelect = (optionValue: any) => {
//     onSelect(optionValue);
//     setIsOpen(false);
//   };

//   const defaultButton = (
//     <button
//       onClick={() => setIsOpen(!isOpen)}
//       className={`text-sm font-medium flex items-center gap-2 w-fit hover:bg-gray-50 rounded px-2 py-1 ${className}`}
//     >
//       {value ? options.find((opt) => opt.value === value)?.label : placeholder}
//     </button>
//   );

//   return (
//     <div className="relative" ref={dropdownRef}>
//       {renderButton ? (
//         <div onClick={() => setIsOpen(!isOpen)}>
//           {renderButton(value, placeholder)}
//         </div>
//       ) : (
//         defaultButton
//       )}

//       {isOpen && (
//         <div className="absolute top-full left-0 mt-1 bg-[#f6f6f6] border border-gray-200 rounded-lg shadow-lg z-50 min-w-[120px]">
//           {options.map((option, index) => (
//             <div
//               key={index}
//               onClick={() => handleSelect(option.value)}
//               className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer first:rounded-t-lg last:rounded-b-lg"
//             >
//               {option.icon}
//               {option.component && React.createElement(option.component)}
//               {option.label}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default DropdownField;
