"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { showEntitlementToast } from "@/lib/utils/entitlementMessages";
import { useForm, FormProvider } from "react-hook-form";
import { IoClose } from "react-icons/io5";
import { FormData } from "@/types/projects/Projects";
import { useCreateProjectMutation } from "@/lib/api/projectsApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";
import { toast } from "sonner";
import RichTextEditorModal from "@/components/shared/DetailsOverview/RichTextEditorModal";

// New Hooks and Components
import { useProjectFormOptions } from "../../../../hooks/projects/useProjectFormOptions";
import CreateProjectForm from "./components/CreateProjectForm";
import { useProjectData } from "./ProjectDataContext";
import { formatToISOWithCurrentTime } from "@/lib/utils/dateUtils";

interface CreateProjectDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId?: string;
  subjectSnapshot?: string;
  initialStatusId?: string;
}

const CreateProjectDrawer = ({ 
  isOpen, 
  onClose, 
  conversationId, 
  subjectSnapshot,
  initialStatusId
}: CreateProjectDrawerProps) => {
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
  const [projectSummary, setProjectSummary] = useState("");
  const [isIconModalOpen, setIsIconModalOpen] = useState(false);
  const [selectedIconName, setSelectedIconName] = useState<string | null>(null);
  const { addProject } = useProjectData();


  // Custom hook for options
  const { options, isLoadingData } = useProjectFormOptions({ skip: !isOpen });

  // Mutations
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();

  const methods = useForm<FormData>({
    defaultValues: {
      projectName: "",
      team: "",
      priority: "",
      labelIds: [],
      leads: "",
      assignees: "",
      status: initialStatusId || "",
      budget: "" as any,
      description: "",
      startDate: "",
      endDate: "",
    },
  });

  const {
    handleSubmit,
    reset,
    setValue,
  } = methods;

  // Handle local state resets
  const resetLocalState = () => {
    reset();
    setProjectSummary("");
    setSelectedIconName(null);
  };

  useEffect(() => {
    if (isOpen && initialStatusId) {
      setValue("status", initialStatusId);
    }
  }, [isOpen, initialStatusId, setValue]);

  const handleClose = () => {
    resetLocalState();
    onClose();
  };

  const handleOpenEditorModal = () => setIsEditorModalOpen(true);
  const handleCloseEditorModal = () => setIsEditorModalOpen(false);
  const handleSaveSummary = (content: string) => setProjectSummary(content);

  const handleIconSelect = (iconName: string) => {
    setSelectedIconName(iconName);
    setIsIconModalOpen(false);
  };

  const handleRemoveIcon = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIconName(null);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        name: data.projectName || null,
        teamId: data.team || null,
        statusId: data.status || null,
        icon: selectedIconName || null,
        shortSummary: projectSummary || null,
        leadId: data.leads || null,
        assignees: Array.isArray(data.assignees) ? data.assignees : (data.assignees ? [data.assignees] : []),
        priority: (data.priority as 'low' | 'medium' | 'high') || null,
        budget: data.budget ? Number(data.budget) : null,
        description: data.description || null,
        labelIds: data.labelIds || [],
        startDate: formatToISOWithCurrentTime(data.startDate) || null,
        endDate: formatToISOWithCurrentTime(data.endDate) || null,
        conversationId: conversationId || null,
        subjectSnapshot: subjectSnapshot || null,
      };
      // console.log("payload", payload);

      const result = await createProject(payload).unwrap();
      
      const newProject = result?.data || result;
      if (newProject) {
        addProject(newProject);
      }

      toast.success("Project created successfully");
      handleClose();
    } catch (error: unknown) {
      // Plan-limit blocks (LIMIT_PROJECTS) get the mapped upgrade toast.
      if (showEntitlementToast(error)) return;
      toast.error((error as any)?.data?.message || "Failed to create project");
    }
  };

  return (
    <>
      {/* Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/15 z-40 transition-opacity duration-300"
          onClick={handleClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-full md:w-[65%] lg:w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between py-4.5 lg:py-6.5 px-4">
          <p className="text-sm sm:text-base text-gray-950 font-medium">
            Create New Projects
          </p>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <IoClose className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <hr className="border border-gray-200" />

        <div className="px-4 py-4 sm:py-6 relative">
          {isLoadingData && (
            <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
              <LoadingSpinner />
            </div>
          )}
          <FormProvider {...methods}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-2"
            >
              <CreateProjectForm
                options={options}
                selectedIconName={selectedIconName}
                projectSummary={projectSummary}
                onIconClick={() => setIsIconModalOpen(true)}
                onRemoveIcon={handleRemoveIcon}
                onOpenEditor={handleOpenEditorModal}
              />

              <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-between mt-6 sm:mt-8">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium transition-colors flex items-center justify-center order-2 sm:order-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isLoadingData}
                  className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm flex items-center justify-center transition-colors order-1 sm:order-2"
                >
                  {isCreating ? <LoadingSpinner className="h-4 w-4" iconClassName="w-4 h-4 text-white" /> : "Create"}
                </button>
              </div>
            </form>
          </FormProvider>
        </div>
      </div>

      <RichTextEditorModal
        isOpen={isEditorModalOpen}
        onClose={handleCloseEditorModal}
        onSave={handleSaveSummary}
        initialContent={projectSummary}
        title="Edit Summary"
        placeholder="Write a short summary"
      />
      <LibraryIconModal
        isOpen={isIconModalOpen}
        onClose={() => setIsIconModalOpen(false)}
        onSelect={handleIconSelect}
        selectedIcon={selectedIconName || undefined}
      />
    </>
  );
};

export default CreateProjectDrawer;
