import { useState, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { IoClose } from "react-icons/io5";
import { RiLink } from "react-icons/ri";
import { MdClose } from "react-icons/md";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import { TaskFormData } from "@/types/tasks/Tasks";
import RichTextEditorModal from "@/components/modules/dashboard/ProjectOverview/RightSideProjectDetails/ProjectDetails/components/RichTextEditorModal";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { priorityOptions } from "@/components/shared/Teams/constants";
import { useCreateTaskMutation } from "@/lib/api/tasksApi";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { fileToBase64 } from "@/lib/utils/fileUtils";
import SafeHtml from "@/components/shared/SafeHtml";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { getLabelIcon } from "@/components/shared/Labels/labelIcons";
import { toast } from "sonner";

interface CreateTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialStatusId?: string;
}

interface TaskStatus { id: string; name: string; color: string; }
interface Team { id: string; name: string; icon?: string; }
interface Member { id: string; displayName?: string; avatarUrl?: string; }
interface Project { id: string; name: string; icon?: string; }
interface TaskLabel { id: string; name: string; color: string; icon?: string; }

const CreateTaskModal = ({ isOpen, onClose, initialStatusId }: CreateTaskModalProps) => {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
    const [taskSummary, setTaskSummary] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // API Queries
    const { data: statusesData, isLoading: isStatusesLoading } = useGetTaskStatusesQuery({});
    const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery({});
    const { data: membersData, isLoading: isMembersLoading } = useGetMembersQuery({});
    const { data: projectsData, isLoading: isProjectsLoading } = useGetAllProjectsQuery({});
    const { data: labelsData, isLoading: isLabelsLoading } = useGetTaskLabelsQuery({});
    // Mutation
    const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<TaskFormData>({
        defaultValues: {
            taskName: "",
            status: initialStatusId || "",
            team: "",
            assignees: "",
            project: "",
            priority: "",
            label: "",
            budget: "",
            documentUrl: "",
        },
    });

    const isLoadingData = isStatusesLoading || isTeamsLoading || isMembersLoading || isProjectsLoading || isLabelsLoading;

    const statusOptions = useMemo(() => {
        return (statusesData?.data || []).map((status: TaskStatus) => ({
            value: status.id,
            label: status.name,
            color: status.color,
        }));
    }, [statusesData]);

    const teamOptions = useMemo(() => {
        return (teamsData?.data || []).map((team: Team) => ({
            value: team.id,
            label: team.name,
            icon: getTeamIcon(team.icon || ""),
        }));
    }, [teamsData]);

    const memberOptions = useMemo(() => {
        return (membersData?.data || []).map((member: Member) => ({
            value: member.id,
            label: member.displayName || "Unknown",
            avatar: member.avatarUrl,
        }));
    }, [membersData]);

    const projectOptionsMap = useMemo(() => {
        return (projectsData || []).map((project: Project) => ({
            value: project.id,
            label: project.name,
        }));
    }, [projectsData]);

    const labelOptionsMap = useMemo(() => {
        return (labelsData?.data || []).map((label: TaskLabel) => ({
            value: label.id,
            label: label.name,
            color: label.color,
            icon: getLabelIcon(label.icon || ""),
        }));
    }, [labelsData]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setUploadedFile(file);
        }
    };

    const handleRemoveFile = () => {
        setUploadedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleOpenEditorModal = () => {
        setIsEditorModalOpen(true);
    };

    const handleCloseEditorModal = () => {
        setIsEditorModalOpen(false);
    };

    const handleSaveSummary = (content: string) => {
        setTaskSummary(content);
    };

    const onSubmit = async (data: TaskFormData) => {
        try {
            let base64File = "";
            if (uploadedFile) {
                const converted = await fileToBase64(uploadedFile);
                base64File = converted.base64Data;
            }

            const payload = {
                name: data.taskName,
                shortSummary: taskSummary,
                statusId: data.status,
                teamId: data.team,
                assignees: Array.isArray(data.assignees) ? data.assignees : [data.assignees],
                projectId: data.project,
                startDate: data.startDate,
                endDate: data.endDate,
                priority: data.priority as 'low' | 'medium' | 'high',
                label: data.label,
                budget: data.budget ? Number(data.budget) : undefined,
                description: "", // Mapping description if needed
                attachment: base64File,
            };

            // console.log(payload);

            await createTask(payload).unwrap();
            toast.success("Task created successfully");
            reset();
            setTaskSummary("");
            setUploadedFile(null);
            onClose();
        } catch (error: unknown) {
            const err = error as { data?: { message?: string } };
            toast.error(err.data?.message || "Failed to create task");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Glassmorphism Background */}
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-[720px] mx-4 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        {/* <Image src={project1} alt="Project" width={20} height={20} />
                        <span className="text-sm text-gray-600">Project name 1</span>
                        <span className="text-gray-400">›</span> */}
                        <span className="text-sm font-medium text-gray-900">New Task</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Content */}
                <div className="px-6 py-6 relative">
                    {isLoadingData && (
                        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                            <LoadingSpinner />
                        </div>
                    )}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-5"
                    >
                        {/* Task Name */}
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-gray-900">
                                Task Name
                            </label>
                            <input
                                {...register("taskName", {
                                    required: "Task name is required",
                                })}
                                placeholder="Enter Task Name"
                                className="w-full h-11 px-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                            />
                            <button
                                type="button"
                                onClick={handleOpenEditorModal}
                                className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
                            >
                                {taskSummary ? (
                                    <SafeHtml html={taskSummary} className="text-xs text-gray-500" />
                                ) : (
                                    "Write a task short summary"
                                )}
                            </button>
                            {errors.taskName && (
                                <p className="text-sm text-red-600">{errors.taskName.message}</p>
                            )}
                        </div>

                        {/* Two Column Layout */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Status */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Status
                                </label>
                                <ReusableSelect
                                    options={statusOptions}
                                    control={control}
                                    name="status"
                                    error={errors.status}
                                    showIcons
                                    placeholder="Select status"
                                />
                            </div>

                            {/* Team */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">Team</label>
                                <ReusableSelect
                                    options={teamOptions}
                                    control={control}
                                    name="team"
                                    error={errors.team}
                                    showIcons
                                    placeholder="Select team"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Assignees */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Assignees
                                </label>
                                <ReusableSelect
                                    options={memberOptions}
                                    control={control}
                                    name="assignees"
                                    error={errors.assignees}
                                    leftIcon={UserIconSVGComponent}
                                    showAvatars
                                    enableSearch
                                    multiSelect
                                    searchPlaceholder="Search members..."
                                    placeholder="Select members"
                                />
                            </div>

                            {/* Project */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Project
                                </label>
                                <ReusableSelect
                                    options={projectOptionsMap}
                                    control={control}
                                    name="project"
                                    error={errors.project}
                                    // leftIcon={UserIconSVGComponent}
                                    showAvatars
                                    enableSearch
                                    searchPlaceholder="Search projects..."
                                    placeholder="Select project"
                                />
                            </div>
                        </div>

                        {/* Two Column Layout - Dates */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Start Date */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Start Date
                                </label>
                                <ReusableDatePicker
                                    control={control}
                                    name="startDate"
                                    error={errors.startDate}
                                    placeholder="Select"
                                />
                            </div>

                            {/* End Date */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    End Date
                                </label>
                                <ReusableDatePicker
                                    control={control}
                                    name="endDate"
                                    error={errors.endDate}
                                    placeholder="Select"
                                />
                            </div>
                        </div>

                        {/* Two Column Layout - Priority & Label */}
                        <div className="grid grid-cols-2 gap-4">
                            {/* Priority */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Priority
                                </label>
                                <ReusableSelect
                                    options={priorityOptions}
                                    control={control}
                                    name="priority"
                                    error={errors.priority}
                                    placeholder="No priority"
                                />
                            </div>

                            {/* Label */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-gray-900">
                                    Label
                                </label>
                                <ReusableSelect
                                    options={labelOptionsMap}
                                    control={control}
                                    name="label"
                                    error={errors.label}
                                    showIcons
                                    placeholder="Select label"
                                />
                            </div>
                        </div>

                        {/* Budget */}
                        {/* Budget */}
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-medium text-gray-900 w-24">
                                Budget
                            </label>
                            <ReusableInput
                                placeholder="Enter a budget"
                                register={register}
                                name="budget"
                                error={errors.budget}
                                className="flex-1"
                            />
                        </div>

                        {/* Attachments */}
                        <div className="flex gap-4">
                            <label className="text-sm font-medium text-gray-900 w-24 pt-3">
                                Attachments
                            </label>
                            <div className="flex flex-col gap-2 flex-1">
                                <div className="relative w-full">
                                    <RiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        {...register("documentUrl")}
                                        placeholder="Enter Document URL"
                                        className="w-full h-11 pl-10 pr-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="border border-dashed border-gray-300 rounded-lg p-4 hover:bg-gray-50 transition-colors w-full">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="cursor-pointer flex flex-col items-center gap-1"
                                    >
                                        <p className="text-sm text-gray-500 font-medium">
                                            Upload a Document
                                        </p>
                                    </label>

                                    {uploadedFile && (
                                        <div className="mt-2 p-2 bg-blue-50 rounded border flex items-center justify-between">
                                            <p className="text-sm text-blue-700">
                                                Selected: {uploadedFile.name}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={handleRemoveFile}
                                                className="text-blue-700 hover:text-blue-900 transition-colors"
                                            >
                                                <MdClose className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <button
                            type="submit"
                            disabled={isCreating || isLoadingData}
                            className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm font-medium transition-colors flex items-center justify-center"
                        >
                            {isCreating ? <LoadingSpinner className="h-4 w-4" iconClassName="w-4 h-4 text-white" /> : "Create"}
                        </button>
                    </form>
                </div>
            </div>

            <RichTextEditorModal
                isOpen={isEditorModalOpen}
                onClose={handleCloseEditorModal}
                onSave={handleSaveSummary}
                initialContent={taskSummary}
                title="Edit Task Summary"
                placeholder="Write a task short summary"
            />
        </div>
    );
};

export default CreateTaskModal;
