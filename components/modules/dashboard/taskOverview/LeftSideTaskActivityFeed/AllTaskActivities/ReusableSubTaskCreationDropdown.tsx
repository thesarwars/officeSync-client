// import { ReusableDropdownProps } from "@/types/subtask/Subtask";
// import React, { useState } from "react";

// const ReusableSubtaskCreationDropdown: React.FC<ReusableDropdownProps> = ({
//   trigger,
//   options,
//   onSelect,
//   className = "",
//   dropdownClassName = "",
// }) => {
//   const [isOpen, setIsOpen] = useState(false);

//   return (
//     <div className={`relative ${className}`}>
//       <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
//       {isOpen && (
//         <div
//           className={`absolute top-full left-0 mt-1 bg-[#f6f6f6] border border-gray-200 rounded-lg shadow-lg z-50 ${dropdownClassName}`}
//         >
//           {options.map((option, idx) => (
//             <div
//               key={idx}
//               onClick={() => {
//                 onSelect(option.value);
//                 setIsOpen(false);
//               }}
//               className={`flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer ${
//                 idx === 0 ? "rounded-t-lg" : ""
//               } ${idx === options.length - 1 ? "rounded-b-lg" : ""}`}
//             >
//               {option.icon}
//               {option.color && (
//                 <span
//                   className="w-2 h-2 rounded-full"
//                   style={{ backgroundColor: option.color }}
//                 ></span>
//               )}
//               <span className="text-sm text-gray-950">{option.label}</span>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default ReusableSubtaskCreationDropdown;
