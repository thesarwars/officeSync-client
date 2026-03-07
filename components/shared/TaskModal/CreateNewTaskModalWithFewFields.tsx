"use client";
import React, { useState, useRef, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useCreateTaskMutation } from "@/lib/api/tasksApi";
import { IoClose } from "react-icons/io5";
import { EditorContent } from "@tiptap/react";
import { toast } from "sonner";
import SimpleDatePicker from "@/components/shared/DetailsOverview/SimpleDatePicker";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
import AssignMemberSVGComponent from "@/public/assets/dashboard-svg/AssignMember";
import { useTaskData } from "@/components/modules/dashboard/allTasks/TaskDataContext";
import { useProjectActions } from "@/components/modules/dashboard/allProjects/ProjectDataContext";
import TaskStatusDropdown from "@/components/shared/Dropdown/TaskStatusDropdown";
import LabelDropdown from "@/components/shared/Dropdown/LabelDropdown";
import AssigneeDropdown from "@/components/shared/Dropdown/AssigneeDropdown";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { formatToISOWithCurrentTime } from "@/lib/utils/dateUtils";
import { FaCaretRight } from "react-icons/fa";

interface CreateNewTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId?: string;
    projectName?: string;
    projectIcon?: string | null;
    messageId?: string;
    subjectSnapshot?: string;
    onSuccess?: () => void;
}

interface TaskFormData {
    taskName: string;
    status: string;
    assignees: string[]; // Array of member IDs
    labelIds: string[];
    startDate: string | null;
    endDate: string | null;
    description: string;
}

// Convert hex color to rgba with reduced opacity - moved outside to prevent recreation
const hexToRgba = (hex: string, opacity: number = 0.15) => {
    if (!hex || typeof hex !== 'string') return `rgba(0, 0, 0, ${opacity})`;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const CreateNewTaskModalWithFewFields = ({
    isOpen,
    onClose,
    projectId,
    projectName,
    projectIcon,
    messageId,
    subjectSnapshot,
    onSuccess,
}: CreateNewTaskModalProps) => {
    const [taskStatus, setTaskStatus] = useState(""); // Stores status ID
    const [assignees, setAssignees] = useState<string[]>([]); // Array of member IDs
    const [labelIds, setLabelIds] = useState<string[]>([]);
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);
    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [isLabelDropdownOpen, setIsLabelDropdownOpen] = useState(false);
    const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);

    const statusButtonRef = useRef<HTMLButtonElement>(null);
    const labelButtonRef = useRef<HTMLButtonElement>(null);
    const assigneeButtonRef = useRef<HTMLButtonElement>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<TaskFormData>({
        defaultValues: {
            taskName:  "",
        }
    });

    const { addTask, triggerRefresh } = useTaskData();
    const { triggerRefresh: triggerProjectRefresh } = useProjectActions();
    const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();

    const editor = useTipTapEditor({
        initialContent: "",
        minHeight: "120px",
        maxHeight: "300px",
        placeholder: "Add description...",
    });

    const handleClose = useCallback(() => {
        reset();
        editor?.commands.setContent("");
        setTaskStatus("");
        setAssignees([]);
        setLabelIds([]);
        setStartDate(null);
        setEndDate(null);
        onClose();
    }, [reset, editor, onClose]);

    const onSubmit = useCallback(async (data: TaskFormData) => {
        try {
            const formData = {
                name: data.taskName || null,
                statusId: taskStatus || null,
                assignees: assignees.length > 0 ? assignees : null,
                labelIds: labelIds.length > 0 ? labelIds : null,
                startDate: formatToISOWithCurrentTime(startDate) || null,
                endDate: formatToISOWithCurrentTime(endDate) || null,
                description: editor?.getHTML() || null,
                projectId: projectId || null,
                messageId,
                subjectSnapshot,
            };
            // console.log("formData", formData);

            const result = await createTask(formData).unwrap();
            const newTask = result?.data || result;
            
            // Immediately add to local context for instant UI update
            if (newTask) {
                addTask(newTask);
                triggerRefresh();
                
                // If this is a project-scoped task, trigger project refresh too
                if (projectId) {
                    triggerProjectRefresh();
                }
            }

            toast.success("Task created successfully!");
            if (onSuccess) onSuccess();
            handleClose();
        } catch (error: unknown) {
            console.error("Failed to create task:", error);
            const errorData = (error as { data?: { message?: string } })?.data;
            toast.error(errorData?.message || "Failed to create task. Please try again.");
        }
    }, [taskStatus, assignees, labelIds, startDate, endDate, editor, projectId, messageId, subjectSnapshot, createTask, handleClose, addTask, triggerRefresh, onSuccess]);

    // Stabilize API data references
    const { data: statusesData } = useGetTaskStatusesQuery({}, { skip: !isOpen });
    const { data: membersData } = useGetMembersQuery({}, { skip: !isOpen });
    const { data: labelsData } = useGetTaskLabelsQuery({}, { skip: !isOpen });

    const statuses = useMemo(() => statusesData?.data || [], [statusesData]);
    const members = useMemo(() => membersData?.data || [], [membersData]);
    const labels = useMemo(() => labelsData?.data || [], [labelsData]);

    const selectedStatusData = useMemo(() => 
        statuses?.find((s: { id: string; name: string; color: string }) => s?.id === taskStatus),
    [statuses, taskStatus]);

    const selectedMembersData = useMemo(() => 
        members?.filter((m: { id: string; displayName: string }) => assignees?.includes(m?.id)),
    [members, assignees]);

    const selectedLabelData = useMemo(() => 
        labels?.filter((l: { id: string; name: string; color: string; icon?: string | null }) => labelIds?.includes(l?.id)),
    [labels, labelIds]);


    // Handle project icon rendering
    const ProjectIconComp = useMemo(() => {
        if (!projectIcon) return null;
        return getLibraryIcon(projectIcon);
    }, [projectIcon]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            {/* Responsive Modal Container */}
            <div className="relative w-full max-w-md md:max-w-[624px] lg:max-w-[624px] rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        {projectName && (
                            <>
                                {ProjectIconComp && (
                                    <div className="w-5 h-5 flex items-center justify-center">
                                         {React.createElement(ProjectIconComp, { className: "w-4 h-4 text-blue-600" })}
                                    </div>
                                )}
                                <span className="text-sm text-gray-600">{projectName}</span>
                                <span><FaCaretRight className="text-gray-600" /></span>
                            </>
                        )}
                        <span className="text-sm font-medium text-gray-900">New Task</span>
                    </div>
                    <button
                        onClick={handleClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSubmit(onSubmit)} className="px-4 md:px-6 py-4 md:py-6">
                    {/* Task Name */}
                    <div className="mb-4">
                        <input
                            {...register("taskName", { required: "Task name is required" })}
                            placeholder="Task Name"
                            className="w-full text-base font-medium placeholder:text-gray-400 focus:outline-none"
                        />
                        {errors.taskName && (
                            <p className="text-sm text-red-600 mt-1">{errors.taskName.message}</p>
                        )}
                    </div>

                    {/* Description Editor */}
                    <div id="description-section" className="mb-6">
                        {editor && (
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <ReuseableTipTapEditorToolbar editor={editor} />
                                <EditorContent editor={editor} className="editor-content" />
                            </div>
                        )}
                    </div>

                    {/* Action Buttons Row - Responsive layout */}
                    <div className="flex items-center gap-2 mb-6 flex-wrap">
                        {/* Task Status Button */}
                        <div className="relative">
                            <button
                                ref={statusButtonRef}
                                type="button"
                                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
                            >
                                <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: selectedStatusData?.color || '#D1D5DB' }} 
                                />
                                <span className="text-sm text-gray-700">
                                    {selectedStatusData?.name || "Status"}
                                </span>
                            </button>
                            <TaskStatusDropdown
                                isOpen={isStatusDropdownOpen}
                                onClose={() => setIsStatusDropdownOpen(false)}
                                selectedStatus={taskStatus}
                                onSelectStatus={setTaskStatus}
                                buttonRef={statusButtonRef}
                            />
                        </div>

                        {/* Assignee Button */}
                        <div className="relative">
                            <button
                                ref={assigneeButtonRef}
                                type="button"
                                onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)}
                                className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
                            >
                                {selectedMembersData?.length > 0 ? (
                                    <>
                                        <AssignMemberSVGComponent className="w-5 h-5" color="#09090b" />
                                        <span className="text-sm text-gray-700">
                                            {selectedMembersData?.length === 1
                                                ? (selectedMembersData[0] as { displayName: string }).displayName
                                                : `${selectedMembersData?.length} members`}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <AssignMemberSVGComponent className="w-5 h-5" color="#09090b" />
                                        <span className="text-sm text-gray-700">Assignee</span>
                                    </>
                                )}
                            </button>
                            <AssigneeDropdown
                                isOpen={isAssigneeDropdownOpen}
                                onClose={() => setIsAssigneeDropdownOpen(false)}
                                selectedAssignees={assignees}
                                onSelectAssignees={setAssignees}
                                buttonRef={assigneeButtonRef}
                            />
                        </div>

                        {/* Label Button */}
                        <div className="relative">
                            <button
                                ref={labelButtonRef}
                                type="button"
                                onClick={() => setIsLabelDropdownOpen(!isLabelDropdownOpen)}
                                className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors border border-gray-200"
                            >
                                {selectedLabelData.length > 0 ? (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        {selectedLabelData.map((label: { id: string; name: string; color: string; icon?: string | null }, idx: number) => {
                                            const Icon = label?.icon ? getLibraryIcon(label?.icon) : null;
                                            return (
                                                <div 
                                                    key={idx}
                                                    className="w-6 h-6 rounded flex items-center justify-center"
                                                    style={{ backgroundColor: hexToRgba(label?.color, 0.15) }}
                                                    title={label?.name}
                                                >
                                                    {Icon ? (
                                                        React.createElement(Icon, { 
                                                            className: "w-4 h-4",
                                                            style: { color: label?.color }
                                                        })
                                                    ) : (
                                                        <div className="w-4 h-4 rounded-sm border border-gray-200" style={{ backgroundColor: label?.color }} />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <>
                                        {/* Default Label Icon */}
                                        {getLibraryIcon("LuTag") ? (
                                            React.createElement(getLibraryIcon("LuTag"), { className: "w-5 h-5 text-gray-900" })
                                        ) : (
                                            <div className="w-5 h-5 bg-gray-200 rounded-sm" />
                                        )}
                                        <span className="text-sm text-gray-700">Label</span>
                                    </>
                                )}
                            </button>
                            <LabelDropdown
                                isOpen={isLabelDropdownOpen}
                                onClose={() => setIsLabelDropdownOpen(false)}
                                selectedLabels={labelIds}
                                onSelectLabels={setLabelIds}
                                buttonRef={labelButtonRef}
                            />
                        </div>

                        {/* Start Date Picker */}
                        <SimpleDatePicker
                            value={startDate}
                            onDateChange={setStartDate}
                            placeholder="Start Date"
                            iconColor="#09090b"
                            className="border border-gray-200 rounded-lg p-0.5"
                        />

                        {/* End Date Picker */}
                        <SimpleDatePicker
                            value={endDate}
                            onDateChange={setEndDate}
                            placeholder="End Date"
                            iconColor="#09090b"
                            className="border border-gray-200 rounded-lg p-0.5"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isCreating}
                        className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm font-medium transition-colors flex items-center justify-center"
                    >
                        {isCreating ? (
                            <LoadingSpinner className="h-5" iconClassName="w-5 h-5 text-white" />
                        ) : (
                            "Create"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateNewTaskModalWithFewFields;