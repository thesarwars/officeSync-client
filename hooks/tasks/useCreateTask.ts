import { useState, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useCreateTaskMutation } from "@/lib/api/tasksApi";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { fileToBase64 } from "@/lib/utils/fileUtils";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { toast } from "sonner";
import { TaskFormData } from "@/types/tasks/Tasks";

interface TaskStatus { id: string; name: string; color: string; }
interface Team { id: string; name: string; icon?: string; }
interface Member { id: string; displayName?: string; avatarUrl?: string; }
interface Project { id: string; name: string; icon?: string; }
interface TaskLabel { id: string; name: string; color: string; icon?: string; }

interface UseCreateTaskProps {
    onClose: () => void;
    initialStatusId?: string;
    initialProjectId?: string;
    parentTaskId?: string;
}

export const useCreateTask = ({ onClose, initialStatusId, initialProjectId, parentTaskId }: UseCreateTaskProps) => {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
    const [taskSummary, setTaskSummary] = useState("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);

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
            project: initialProjectId || "",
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
            icon: null, // Select requires icon if showIcons is true but we handle color dots separately if no icon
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
            icon: getLibraryIcon(project.icon || ""),
        }));
    }, [projectsData]);

    const labelOptionsMap = useMemo(() => {
        return (labelsData?.data || []).map((label: TaskLabel) => ({
            value: label.id,
            label: label.name,
            color: label.color,
            icon: getLibraryIcon(label.icon || ""),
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
                name: data.taskName || null,
                shortSummary: taskSummary || null,
                statusId: data.status || null,
                teamId: data.team || null,
                // assignees: Array.isArray(data.assignees) ? data.assignees : [data.assignees],
                assignees: Array.isArray(data.assignees) ? data.assignees : (data.assignees ? [data.assignees] : []),
                projectId: data.project || null,
                startDate: data.startDate || null,
                endDate: data.endDate || null,
                priority: data.priority || null,
                label: data.label || null,
                budget: data.budget ? Number(data.budget) : undefined,
                // description: data.description || null, 
                attachment: base64File,
                parentTaskId: parentTaskId || null,
            };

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

    return {
        register,
        control,
        handleSubmit,
        errors,
        isLoadingData,
        isCreating,
        statusOptions,
        teamOptions,
        memberOptions,
        projectOptionsMap,
        labelOptionsMap,
        uploadedFile,
        taskSummary,
        isEditorModalOpen,
        fileInputRef,
        handleFileChange,
        handleRemoveFile,
        handleOpenEditorModal,
        handleCloseEditorModal,
        handleSaveSummary,
        onSubmit,
    };
};
