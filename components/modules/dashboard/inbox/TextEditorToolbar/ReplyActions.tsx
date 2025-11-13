// import React from "react";
// import { VscTrash, VscSend } from "react-icons/vsc";

// interface ReplyActionsProps {
//   onDiscard: () => void;
//   onSend: () => void;
//   // isSending: boolean;
//   canSend: boolean;
// }

// export const ReplyActions: React.FC<ReplyActionsProps> = ({
//   onDiscard,
//   onSend,
//   // isSending,
//   // canSend,
// }) => (
//   <div className="flex items-center justify-end gap-3 p-4 bg-gray-50">
//     <button
//       type="button"
//       onClick={onDiscard}
//       // disabled={isSending}
//       className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//     >
//       <VscTrash className="w-4 h-4" />
//       Discard
//     </button>

//     <button
//       type="button"
//       onClick={onSend}
//       // disabled={isSending || !canSend}
//       className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//     >
//       <VscSend className="w-4 h-4" />
//       {/* {isSending ? "Sending..." : "Send Reply"} */}
//       Send Reply
//     </button>
//   </div>
// );
