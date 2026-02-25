// import React from "react";

// interface DeleteModalProps {
//   isOpen: boolean;
//   onConfirm: () => void;
//   onCancel: () => void;
// }

// const DeleteModal: React.FC<DeleteModalProps> = ({
//   isOpen,
//   onConfirm,
//   onCancel,
// }) => {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg p-6 w-96">
//         <h3 className="text-lg font-medium text-gray-900 mb-4">
//           Are you sure? Do you want to delete this status?
//         </h3>
//         <div className="flex justify-end gap-3">
//           <button
//             onClick={onCancel}
//             className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={onConfirm}
//             className="px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700"
//           >
//             OK
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default DeleteModal;
