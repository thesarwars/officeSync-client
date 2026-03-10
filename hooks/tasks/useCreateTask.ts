/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import useDebounce from "@/hooks/useDebounce";
import { useCreateTaskMutation } from "@/lib/api/tasksApi";
import { useGetTaskStatusesQuery, useGetTaskLabelsQuery } from "@/lib/api/settingsApi";
import { useGetTeamsQuery } from "@/lib/api/teamsApi";
import { useGetMembersQuery } from "@/lib/api/membersApi";
import { useGetAllProjectsQuery, useGetProjectByIdQuery } from "@/lib/api/projectsApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useTaskData } from "@/components/modules/dashboard/allTasks/TaskDataContext";
import { useProjectActions } from "@/components/modules/dashboard/allProjects/ProjectDataContext";
import { getTeamIcon } from "@/components/shared/Teams/teamIcons";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
import { toast } from "sonner";
import { formatToISOWithCurrentTime } from "@/lib/utils/dateUtils";
import { TaskFormData } from "@/types/tasks/Tasks";

interface TaskStatus { id: string; name: string; color: string; }
interface Team { id: string; name: string; icon?: string; }
interface Member { id: string; displayName?: string; avatarUrl?: string; }
interface Project { id: string; name: string; icon?: string; }
interface TaskLabel { id: string; name: string; color: string; icon?: string; }

interface UseCreateTaskProps {
    onClose: () => void;
    isOpen?: boolean;
    initialStatusId?: string;
    initialProjectId?: string;
    parentTaskId?: string;
}

export const useCreateTask = ({ onClose, isOpen = true, initialStatusId, initialProjectId, parentTaskId }: UseCreateTaskProps) => {
    const { addTask, triggerRefresh } = useTaskData();
    const { triggerRefresh: triggerProjectRefresh } = useProjectActions();
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
    const [taskSummary, setTaskSummary] = useState("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Projects pagination and search state
    const [projectSearch, setProjectSearch] = useState("");
    const [projectPage, setProjectPage] = useState(1);
    const debouncedProjectSearch = useDebounce(projectSearch, 600);

    // API Queries
    const { data: statusesData, isLoading: isStatusesLoading } = useGetTaskStatusesQuery({}, { skip: !isOpen });
    const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery({}, { skip: !isOpen });
    const { data: membersData, isLoading: isMembersLoading } = useGetMembersQuery({}, { skip: !isOpen });
    const { 
        data: projectsResponse, 
        isLoading: isProjectsLoading,
        isFetching: isProjectsFetching 
    } = useGetAllProjectsQuery({
        search: debouncedProjectSearch,
        page: projectPage,
        limit: 10
    }, { skip: !isOpen });

    // Fetch the pre-selected project by ID so it can always be displayed in the dropdown,
    // even if it's on a later page of the infinite scroll list.
    const { data: initialProjectData } = useGetProjectByIdQuery(
        initialProjectId!,
        { skip: !isOpen || !initialProjectId }
    );

    // Reset and accumulation logic using render-phase adjustment for efficiency and to avoid useEffect lint errors
    const [accumulatedProjects, setAccumulatedProjects] = useState<any[]>([]);
    const [hasMoreProjects, setHasMoreProjects] = useState(true);
    const [prevProjectSearch, setPrevProjectSearch] = useState(debouncedProjectSearch);
    const [lastResponse, setLastResponse] = useState<any>(null);

    // Handle search change - reset everything synchronoulsy during render
    if (prevProjectSearch !== debouncedProjectSearch) {
        setPrevProjectSearch(debouncedProjectSearch);
        setProjectPage(1);
        setAccumulatedProjects([]);
        setHasMoreProjects(true);
        setLastResponse(null);
    }

    // Handle data response - accumulate projects synchronoulsy during render
    if (projectsResponse && projectsResponse !== lastResponse) {
        setLastResponse(projectsResponse);
        const newItems = Array.isArray(projectsResponse?.data) ? projectsResponse?.data : (Array.isArray(projectsResponse) ? projectsResponse : []);
        
        // Simple hasMore check based on page size (limit is 10)
        setHasMoreProjects(newItems?.length >= 10);
        
        if (projectPage === 1) {
            setAccumulatedProjects(newItems);
        } else {
            setAccumulatedProjects(prev => {
                const existingIds = new Set(prev?.map(p => p?.id));
                const filteredNew = newItems?.filter((p: any) => !existingIds.has(p?.id));
                return [...prev, ...filteredNew];
            });
        }
    }

    const { data: labelsData, isLoading: isLabelsLoading } = useGetTaskLabelsQuery({}, { skip: !isOpen });
    
    // Mutation
    const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
    const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

    const {
        register,
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { errors },
    } = useForm<TaskFormData>({
        defaultValues: {
            taskName: "",
            status: initialStatusId || "",
            team: "",
            assignees: "",
            project: initialProjectId || "",
            priority: "",
            labelIds: [],
            budget: "",
            documentUrl: "",
        },
    });

    // Sync the project field whenever the modal opens or the pre-selected project changes.
    // This is needed because the modal is always mounted in the layout, so useForm only
    // initializes once. When the user clicks the '+' on a project in the sidebar,
    // initialProjectId prop updates but the form value doesn't automatically reflect it.
    useEffect(() => {
        if (isOpen) {
            setValue("project", initialProjectId || "");
        }
    }, [isOpen, initialProjectId, setValue]);

    const isLoadingData = isStatusesLoading || isTeamsLoading || isMembersLoading || isProjectsLoading || isLabelsLoading;

    const statusOptions = useMemo(() => {
        return (statusesData?.data || []).map((status: TaskStatus) => ({
            value: status?.id,
            label: status?.name,
            color: status?.color,
            icon: null, // Select requires icon if showIcons is true but we handle color dots separately if no icon
        }));
    }, [statusesData]);

    const teamOptions = useMemo(() => {
        return (teamsData?.data || []).map((team: Team) => ({
            value: team?.id,
            label: team?.name,
            icon: getTeamIcon(team?.icon || ""),
        }));
    }, [teamsData]);

    const memberOptions = useMemo(() => {
        return (membersData?.data || []).map((member: Member) => ({
            value: member?.id,
            label: member?.displayName || "Unknown",
            avatar: member?.avatarUrl,
        }));
    }, [membersData]);

    const projectOptionsMap = useMemo(() => {
        const mappedAccumulated = accumulatedProjects?.map((project: Project) => ({
            value: project?.id,
            label: project?.name,
            icon: getLibraryIcon(project?.icon || ""),
        }));

        // If we have a pre-selected project and it's NOT already in the accumulated list,
        // inject it at the top so the dropdown can display its name and icon.
        if (initialProjectId && initialProjectData) {
            const alreadyInList = mappedAccumulated.some((p) => p.value === initialProjectId);
            if (!alreadyInList) {
                const injected = {
                    value: initialProjectData.id,
                    label: initialProjectData.name,
                    icon: getLibraryIcon(initialProjectData.icon || ""),
                };
                return [injected, ...mappedAccumulated];
            }
        }

        return mappedAccumulated;
    }, [accumulatedProjects, initialProjectId, initialProjectData]);


    const handleProjectSearch = (query: string) => {
        setProjectSearch(query);
    };

    const handleLoadMoreProjects = () => {
        if (hasMoreProjects && !isProjectsFetching && !isProjectsLoading) {
            setProjectPage(prev => prev + 1);
        }
    };

    const labelOptionsMap = useMemo(() => {
        return (labelsData?.data || []).map((label: TaskLabel) => ({
            value: label?.id,
            label: label?.name,
            color: label?.color,
            icon: getLibraryIcon(label?.icon || ""),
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
            const payload = {
                name: data.taskName || null,
                shortSummary: taskSummary || null,
                statusId: data.status || null,
                teamId: data.team || null,
                assignees: Array.isArray(data.assignees) ? data.assignees : (data.assignees ? [data.assignees] : []),
                projectId: data.project || null,
                startDate: formatToISOWithCurrentTime(data.startDate) || null,
                endDate: formatToISOWithCurrentTime(data.endDate) || null,
                priority: data.priority || null,
                labelIds: data.labelIds || [],
                budget: data.budget ? Number(data.budget) : undefined,
                parentTaskId: parentTaskId || null,
            };

            // console.log("payload", payload);

            const response = await createTask(payload).unwrap();
            const taskId = response?.data?.id || response?.id;
            const newTask = response?.data || response;

            // Optimistically add the task and trigger a refresh to reset pagination
            if (newTask) {
                addTask(newTask);
                triggerRefresh();

                // Trigger project-wide refresh if a project is associated
                if (data.project) {
                    triggerProjectRefresh();
                }
            }

            if (uploadedFile && taskId) {
                try {
                    const formData = new FormData();
                    formData.append("file", uploadedFile);
                    formData.append("source", "task");
                    formData.append("taskId", taskId);
                    
                    await uploadFile(formData).unwrap();
                    toast.success("Task created and file uploaded successfully");
                } catch (uploadError: unknown) {
                    console.error("File upload error:", uploadError);
                    toast.error("Task created, but file upload failed");
                }
            } else {
                toast.success("Task created successfully");
            }

            reset();
            setTaskSummary("");
            setUploadedFile(null);
            onClose();
        } catch (error: unknown) {
            console.error("Task creation error:", error);
            const err = error as { data?: { message?: string }; message?: string };
            const errorMessage = err.data?.message || err.message || "Failed to create task";
            toast.error(errorMessage);
        }
    };

    return {
        register,
        control,
        handleSubmit,
        errors,
        isLoadingData,
        isCreating: isCreating || isUploading,
        statusOptions,
        teamOptions,
        memberOptions,
        projectOptionsMap,
        labelOptionsMap,
        hasMoreProjects,
        isProjectsFetching,
        handleProjectSearch,
        handleLoadMoreProjects,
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
