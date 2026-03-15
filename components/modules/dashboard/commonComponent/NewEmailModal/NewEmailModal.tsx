/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import EmailForm from "./EmailForm";
import EmailBodyEditor from "./EmailBodyEditor";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { useGetAllTasksQuery } from "@/lib/api/tasksApi";
import { useSendEmailMutation } from "@/lib/api/emailApi";
import { useUploadFileMutation } from "@/lib/api/fileApi";
import { useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
import { toast } from "sonner";
import useDebounce from "@/hooks/useDebounce";

interface NewEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: string; // "task" or "project"
  entityId: string;
  projectId?: string;
  initialProject?: any;
  initialTask?: any;
}

const NewEmailModal = ({ 
  isOpen, 
  onClose, 
  entityType, 
  entityId, 
  projectId,
  initialProject,
  initialTask
}: NewEmailModalProps) => {
  const [formData, setFormData] = useState({
    project: (entityType === "project" ? entityId : (projectId || "")) || (initialProject?.id?.toString() || ""),
    task: (entityType === "task" ? entityId : "") || (initialTask?.id?.toString() || ""),
    reminder: "",
    to: [] as string[],
    cc: [] as string[],
    bcc: [] as string[],
    subject: "",
    body: "",
    attachments: [] as File[],
  });
  
  const [resetKey, setResetKey] = useState(0);
  const [hasSetSignature, setHasSetSignature] = useState(false);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  
  // Projects pagination and search state
  const [projectSearch, setProjectSearch] = useState("");
  const [projectPage, setProjectPage] = useState(1);
  const debouncedProjectSearch = useDebounce(projectSearch, 600);

  // Tasks pagination and search state
  const [taskSearch, setTaskSearch] = useState("");
  const debouncedTaskSearch = useDebounce(taskSearch, 600);

  const [projectsData, setProjectsData] = useState<{ items: any[], hasMore: boolean }>({ items: [], hasMore: true });
  const [tasksData, setTasksData] = useState<{ items: any[], hasMore: boolean }>({ items: [], hasMore: true });
  const [taskPage, setTaskPage] = useState(1);
  const [prevProjectSearch, setPrevProjectSearch] = useState("");
  const [prevTaskSearch, setPrevTaskSearch] = useState("");
  const [prevSelectedProject, setPrevSelectedProject] = useState("");

  const [lastProjectsResponse, setLastProjectsResponse] = useState<any>(null);
  const [lastTasksResponse, setLastTasksResponse] = useState<any>(null);

  const [sendEmail, { isLoading: isSending }] = useSendEmailMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  // Fetch Profile Settings for signature
  const { data: profileSettings } = useGetProfileSettingsQuery({}, { skip: !isOpen });
  const signature = profileSettings?.data?.signature;

  // Fetch Projects
  const { 
    data: projectsResponse, 
    isLoading: isProjectsLoading, 
    isFetching: isProjectsFetching,
    isError: isProjectsError 
  } = useGetAllProjectsQuery({
    search: debouncedProjectSearch,
    page: projectPage,
    limit: 20
  }, { skip: !isOpen });

  // Fetch Tasks for selected project
  const { 
    data: tasksResponse, 
    isLoading: isTasksLoading, 
    isFetching: isTasksFetching,
    isError: isTasksError,
  } = useGetAllTasksQuery(
    formData.project ? { 
        projectId: formData.project,
        search: debouncedTaskSearch,
        limit: 20,
        page: taskPage
    } : {},
    { skip: !formData.project }
  );

  // Reset projects when search changes (render phase)
  if (prevProjectSearch !== debouncedProjectSearch) {
    setPrevProjectSearch(debouncedProjectSearch);
    setProjectPage(1);
    setProjectsData({ items: [], hasMore: true });
    setLastProjectsResponse(null);
  }

  // Reset tasks when project or search changes (render phase)
  if (prevTaskSearch !== debouncedTaskSearch || prevSelectedProject !== formData.project) {
    setPrevTaskSearch(debouncedTaskSearch);
    setPrevSelectedProject(formData.project);
    setTaskPage(1);
    setTasksData({ items: [], hasMore: true });
    setLastTasksResponse(null);
  }

  // Accumulate Projects during render
  if (projectsResponse && projectsResponse !== lastProjectsResponse) {
    setLastProjectsResponse(projectsResponse);
    const newItems = Array.isArray(projectsResponse?.data) ? projectsResponse?.data : (Array.isArray(projectsResponse) ? projectsResponse : []);
    const hasMore = newItems?.length >= 20; // limit is 20
    
    setProjectsData(prev => {
      if (projectPage === 1) {
        return { items: newItems, hasMore };
      }
      const existingIds = new Set(prev?.items?.map(p => p?.id));
      const filteredNew = newItems.filter((p: any) => !existingIds.has(p?.id));
      return { 
        items: [...prev?.items, ...filteredNew], 
        hasMore 
      };
    });
  }

  // Accumulate Tasks during render
  if (tasksResponse && tasksResponse !== lastTasksResponse) {
    setLastTasksResponse(tasksResponse);
    const newItems = Array.isArray(tasksResponse?.data) ? tasksResponse?.data : (Array.isArray(tasksResponse) ? tasksResponse : []);
    const hasMore = newItems?.length >= 20; // limit is 20
    
    setTasksData(prev => {
      if (taskPage === 1) {
        return { items: newItems, hasMore };
      }
      const existingIds = new Set(prev?.items?.map(t => t?.id));
      const filteredNew = newItems.filter((t: any) => !existingIds.has(t?.id));
      return { 
        items: [...prev?.items, ...filteredNew], 
        hasMore 
      };
    });
  }

  const projectOptions = useMemo(() => {
    const options = projectsData?.items?.map((p: { id: string | number; name: string; icon?: string | null }) => ({
      id: p?.id?.toString(),
      name: p?.name,
      icon: p?.icon,
    }));

    // Inject initial project if not present
    if (initialProject && !options?.find(o => o?.id === String(initialProject?.id))) {
      options?.unshift({
        id: String(initialProject?.id),
        name: initialProject?.name,
        icon: initialProject?.icon
      });
    }
    return options;
  }, [projectsData.items, initialProject]);

  const taskOptions = useMemo(() => {
    const options = tasksData?.items?.map((t: { id: string | number; name: string; status?: { color?: string } }) => ({
      id: t?.id?.toString(),
      name: t?.name,
      color: t?.status?.color
    }));

    // Inject initial task if not present
    if (initialTask && !options?.find(o => o?.id === String(initialTask?.id))) {
      options?.unshift({
        id: String(initialTask?.id),
        name: initialTask?.name,
        color: initialTask?.status?.color
      });
    }
    return options;
  }, [tasksData.items, initialTask]);

  const handleProjectSearch = (query: string) => {
    setProjectSearch(query);
    setProjectPage(1);
  };

  const handleLoadMoreProjects = () => {
    if (projectsData?.hasMore && !isProjectsFetching && !isProjectsLoading) {
      setProjectPage(prev => prev + 1);
    }
  };

  const handleTaskSearch = (query: string) => {
    setTaskSearch(query);
    setTaskPage(1);
  };

  const handleLoadMoreTasks = () => {
    if (tasksData?.hasMore && !isTasksFetching && !isTasksLoading) {
      setTaskPage((prev: number) => prev + 1);
    }
  };

  const reminderOptions = useMemo(() => {
    return [1, 2, 3, 4, 5, 6].map((day) => ({
      id: `${day} day${day > 1 ? "s" : ""}`,
      name: `${day} day${day > 1 ? "s" : ""}`,
    }));
  }, []);

  const handleSubmit = async () => {
    if (formData.to.length === 0) {
      toast.error("Please add at least one recipient");
      return;
    }
    if (!formData.subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (!formData.body.trim()) {
      toast.error("Please enter a message body");
      return;
    }

    try {
      let attachmentIds: string[] = [];
      
      if (formData.attachments.length > 0) {
        toast.info(`Uploading ${formData.attachments.length} attachment(s)...`);
        const uploadPromises = formData.attachments.map(async (file) => {
          const fileFormData = new FormData();
          fileFormData.append("file", file);
          if (formData.project) fileFormData.append("projectId", formData.project);
          if (formData.task) fileFormData.append("taskId", formData.task);
          
          const response = await uploadFile(fileFormData).unwrap();
          return response?.data?.id || response?.id;
        });
        
        attachmentIds = await Promise.all(uploadPromises);
      }

      const payload: Record<string, any> = {
        toRecipients: formData?.to?.map((email) => ({ email })),
        ccRecipients: formData?.cc?.map((email) => ({ email })),
        bccRecipients: formData?.bcc?.map((email) => ({ email })),
        subject: formData?.subject,
        body: formData?.body,
        bodyType: "HTML",
        attachmentIds: attachmentIds,
        // importance: "normal",
        ...(entityType !== "task" && { projectId: formData?.project || undefined }),
        taskId: formData?.task || undefined,
      };

      if (formData.reminder) {
        payload.followUpReminder = { 
          dueDateString: formData.reminder,
          title: `Follow up: ${formData.subject}`,
          // note: `Automatic follow-up for email sent via Modal`
        };
      }
      // console.log("payload", payload);

      await sendEmail(payload).unwrap();
  //  console.log("res", res);
      toast.success("Email sent successfully");
      
      // Reset form data and editor
      setFormData({
        project: entityType === "project" ? entityId : (projectId || ""),
        task: entityType === "task" ? entityId : "",
        reminder: "",
        to: [],
        cc: [],
        bcc: [],
        subject: "",
        body: "",
        attachments: [],
      });
      setResetKey(prev => prev + 1);

      onClose();
    } catch (error: unknown) {
      console.error("Failed to send email:", error);
      const apiError = error as { data?: { message?: string } };
      toast.error(apiError?.data?.message || "Failed to send email");
    }
  };



  // Sync state during render (replaces useEffect that caused cascading renders)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setHasSetSignature(false);
    }
  }

  // Set default signature during render if it's available and hasn't been set yet
  if (isOpen && signature && !hasSetSignature) {
    setHasSetSignature(true);
    setFormData((prev) => ({ 
      ...prev, 
      body: `<p><br></p><p><br></p>${signature}` 
    }));
  }

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Glassmorphism Background */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      />

      {/* Modal */}
      <div className="relative w-full max-w-4xl mx-4 p-4 sm:p-6 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">New Email</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        {/* Form Section */}
        <div className="py-6 space-y-4">
          {/* Select Fields Row */}
          <div className="flex flex-col lg:flex-row items-stretch gap-4">
            <div className="flex-1 min-w-0">
              <SelectDropdown
                type="project"
                value={formData.project}
                options={projectOptions}
                isLoading={isProjectsLoading}
                isError={isProjectsError}
                disabled={entityType === "task"}
                onSearchChange={handleProjectSearch}
                onLoadMore={handleLoadMoreProjects}
                hasMore={projectsData?.hasMore}
                isLoadingMore={isProjectsFetching}
                onChange={(value) => {
                  setFormData((prev) => ({ ...prev, project: value, task: "" }));
                  setTaskSearch("");
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <SelectDropdown
                type="task"
                value={formData.task}
                options={taskOptions}
                isLoading={isTasksLoading}
                isError={isTasksError}
                onSearchChange={handleTaskSearch}
                onLoadMore={handleLoadMoreTasks}
                hasMore={tasksData?.hasMore}
                isLoadingMore={isTasksFetching}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, task: value }))
                }
              />
            </div>
            <div className="flex-1 min-w-0">
              <SelectDropdown
                type="reminder"
                value={formData.reminder}
                options={reminderOptions}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, reminder: value }))
                }
              />
            </div>
          </div>

          {/* Email Form */}
          <EmailForm
            to={formData.to}
            cc={formData.cc}
            bcc={formData.bcc}
            subject={formData.subject}
            onToChange={(to) => setFormData((prev) => ({ ...prev, to }))}
            onCcChange={(cc) => setFormData((prev) => ({ ...prev, cc }))}
            onBccChange={(bcc) => setFormData((prev) => ({ ...prev, bcc }))}
            onSubjectChange={(subject) =>
              setFormData((prev) => ({ ...prev, subject }))
            }
          />

          {/* Email Body Editor */}
          <EmailBodyEditor
            key={resetKey}
            content={formData.body}
            onContentChange={(body) =>
              setFormData((prev) => ({ ...prev, body }))
            }
            onAttachmentsChange={(attachments) =>
              setFormData((prev) => ({ ...prev, attachments }))
            }
            onSend={handleSubmit}
            isLoading={isSending || isUploading}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default NewEmailModal;
