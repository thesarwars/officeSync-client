// "use client";
// import React, { useState, useRef } from "react";
// import { UseFormRegister, FieldErrors } from "react-hook-form";
// import { IoClose } from "react-icons/io5";
// import { EditorContent, Editor } from "@tiptap/react";

// import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
// import ReuseableTipTapEditorToolbar from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/NewEmailModal/ReuseableTipTapEditorToolbar";
// import LabelTagSVGComponent from "@/public/assets/dashboard-svg/LabelTag";
// import AssignMemberSVGComponent from "@/public/assets/dashboard-svg/AssignMember";
// import { FaCaretRight } from "react-icons/fa";
// import { BsThreeDotsVertical } from "react-icons/bs";
// import Image, { StaticImageData } from "next/image";

// import TaskStatusDropdown from "@/components/shared/Dropdown/TaskStatusDropdown";
// import LabelDropdown from "@/components/shared/Dropdown/LabelDropdown";
// import AssigneeDropdown from "@/components/shared/Dropdown/AssigneeDropdown";
// import { initialTaskStatuses } from "@/components/shared/constants";


// interface TaskFormData {
//     taskName: string;
//     status: string;
//     assignee: number | null;
//     label: string;
//     startDate: string | null;
//     description: string;
// }

// interface DesktopNewTaskModalProps {
//     selectedProject: { id: number; name: string; avatar: StaticImageData } | undefined;
//     handleClose: () => void;
//     register: UseFormRegister<TaskFormData>;
//     errors: FieldErrors<TaskFormData>;
//     editor: Editor | null;
//     taskStatus: string;
//     setTaskStatus: (status: string) => void;
//     assignee: number | null;
//     setAssignee: (assignee: number) => void;
//     label: string;
//     setLabel: (label: string) => void;
//     startDate: string | null;
//     setStartDate: (date: string | null) => void;
//     onSubmit: (e: React.FormEvent) => void;
// }

// const DesktopNewTaskModalWithFewFields: React.FC<DesktopNewTaskModalProps> = ({
//     selectedProject,
//     handleClose,
//     register,
//     errors,
//     editor,
//     taskStatus,
//     setTaskStatus,
//     assignee,
//     setAssignee,
//     label,
//     setLabel,
//     startDate,
//     setStartDate,
//     onSubmit,
// }) => {
//     const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
//     const [isLabelDropdownOpen, setIsLabelDropdownOpen] = useState(false);
//     const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);

//     const statusButtonRef = useRef<HTMLButtonElement>(null);
//     const labelButtonRef = useRef<HTMLButtonElement>(null);
//     const assigneeButtonRef = useRef<HTMLButtonElement>(null);

//     const selectedStatusData = initialTaskStatuses.find(s => s.name === taskStatus);

//     return (
//         <>
//             {/* Glassmorphism Background - Desktop Only */}
//             <div
//                 className="hidden lg:block absolute inset-0 bg-black/20 backdrop-blur-sm"
//                 onClick={handleClose}
//             />

//             {/* Desktop: Centered Modal */}
//             <div className="hidden lg:block relative w-full max-w-[624px] rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
//                 {/* Header */}
//                 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                     <div className="flex items-center gap-2">
//                         {selectedProject && (
//                             <>
//                                 <Image
//                                     src={selectedProject.avatar}
//                                     alt={selectedProject.name}
//                                     width={20}
//                                     height={20}
//                                     className="rounded"
//                                 />
//                                 <span className="text-sm text-gray-600">{selectedProject.name}</span>
//                                 <span><FaCaretRight className="text-gray-600" /></span>
//                             </>
//                         )}
//                         <span className="text-sm font-medium text-gray-900">New Task</span>
//                     </div>
//                     <button
//                         onClick={handleClose}
//                         className="text-gray-500 hover:text-gray-700 transition-colors"
//                     >
//                         <IoClose className="w-5 h-5" />
//                     </button>
//                 </div>

//                 {/* Form Content */}
//                 <form onSubmit={onSubmit} className="px-6 py-6">
//                     {/* Task Name */}
//                     <div className="mb-4">
//                         <input
//                             {...register("taskName", { required: "Task name is required" })}
//                             placeholder="Task Name"
//                             className="w-full text-lg font-medium placeholder:text-gray-400 focus:outline-none"
//                         />
//                         {errors.taskName && (
//                             <p className="text-sm text-red-600 mt-1">{errors.taskName.message}</p>
//                         )}
//                     </div>

//                     {/* Description Editor */}
//                     <div id="description-section" className="mb-6">
//                         {editor && (
//                             <div className="border border-gray-200 rounded-lg overflow-hidden">
//                                 <ReuseableTipTapEditorToolbar editor={editor} />
//                                 <EditorContent editor={editor} className="editor-content" />
//                             </div>
//                         )}
//                     </div>

//                     {/* Action Buttons Row */}
//                     <div className="flex items-center gap-2 mb-6 flex-wrap">
//                         {/* Task Status Button */}
//                         <div className="relative">
//                             <button
//                                 ref={statusButtonRef}
//                                 type="button"
//                                 onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
//                                 className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
//                             >
//                                 {selectedStatusData && (
//                                     <div className={`w-3 h-3 rounded-full ${selectedStatusData.color}`} />
//                                 )}
//                                 <span className="text-sm text-gray-700">
//                                     {taskStatus || "Status"}
//                                 </span>
//                             </button>
//                             <TaskStatusDropdown
//                                 isOpen={isStatusDropdownOpen}
//                                 onClose={() => setIsStatusDropdownOpen(false)}
//                                 selectedStatus={taskStatus}
//                                 onSelectStatus={setTaskStatus}
//                                 buttonRef={statusButtonRef}
//                             />
//                         </div>

//                         {/* Assignee Button */}
//                         <div className="relative">
//                             <button
//                                 ref={assigneeButtonRef}
//                                 type="button"
//                                 onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)}
//                                 className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
//                             >
//                                 <AssignMemberSVGComponent className="w-5 h-5" color="#09090b" />
//                                 <span className="text-sm text-gray-700">Assignee</span>
//                             </button>
//                             <AssigneeDropdown
//                                 isOpen={isAssigneeDropdownOpen}
//                                 onClose={() => setIsAssigneeDropdownOpen(false)}
//                                 selectedAssignee={assignee}
//                                 onSelectAssignee={setAssignee}
//                                 buttonRef={assigneeButtonRef}
//                             />
//                         </div>

//                         {/* Label Button */}
//                         <div className="relative">
//                             <button
//                                 ref={labelButtonRef}
//                                 type="button"
//                                 onClick={() => setIsLabelDropdownOpen(!isLabelDropdownOpen)}
//                                 className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
//                             >
//                                 <LabelTagSVGComponent className="w-5 h-5" color="#09090b" />
//                                 <span className="text-sm text-gray-700">Label</span>
//                             </button>
//                             <LabelDropdown
//                                 isOpen={isLabelDropdownOpen}
//                                 onClose={() => setIsLabelDropdownOpen(false)}
//                                 selectedLabel={label}
//                                 onSelectLabel={setLabel}
//                                 buttonRef={labelButtonRef}
//                             />
//                         </div>

//                         <SimpleDatePicker
//                             value={startDate}
//                             onDateChange={setStartDate}
//                             placeholder="Start Date"
//                             iconColor="#09090b"
//                             className="border border-gray-200 rounded-lg p-0.5 "
//                         />

//                         <button
//                             type="button"
//                             className="flex items-center gap-2 hover:bg-gray-50 rounded px-2 py-1 transition-colors"
//                         >
//                             <BsThreeDotsVertical className="w-4 h-4 text-gray-700" />
//                         </button>
//                     </div>

//                     {/* Submit Button */}
//                     <button
//                         type="submit"
//                         className="w-full h-11 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition-colors"
//                     >
//                         Create
//                     </button>
//                 </form>
//             </div>
//         </>
//     );
// };

// export default DesktopNewTaskModalWithFewFields;
