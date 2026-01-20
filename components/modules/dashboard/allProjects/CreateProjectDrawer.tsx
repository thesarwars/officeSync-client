
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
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

  // Custom hook for options
  const { options, isLoadingData } = useProjectFormOptions();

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
  //    console.log("Full form data:", data);
  // console.log("Project name specifically:", data.projectName);
  // console.log("Type of projectName:", typeof data.projectName);
      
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
        startDate: data.startDate || null,
        endDate: data.endDate || null,
        conversationId: conversationId || null,
        subjectSnapshot: subjectSnapshot || null,
      };

      await createProject(payload).unwrap();
      toast.success("Project created successfully");
      handleClose();
    } catch (error: unknown) {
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




// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useEffect, useState, useMemo } from "react";
// import { useForm } from "react-hook-form";
// import Image from "next/image";
// import msIcon from "@/public/assets/dashboard-svg/ProjectsIcon/ms-icon.png";
// import teamIcon from "@/public/assets/dashboard-svg/ProjectsIcon/team-icon.png";
// import { IoClose, IoCloseCircle } from "react-icons/io5";
// import ReusableInput from "@/components/ui/ReusableInput";
// import ReusableSelect from "@/components/ui/ReusableSelect";
// import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
// import { FormData } from "@/types/projects/Projects";
// import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
// import {
//   priorityOptions,
// } from "@/components/shared/Teams/constants";
// import { useCreateProjectMutation } from "@/lib/api/projectsApi";
// import { useGetProjectStatusesQuery, useGetProjectLabelsQuery } from "@/lib/api/settingsApi";
// import { useGetTeamsQuery } from "@/lib/api/teamsApi";
// import { useGetMembersQuery } from "@/lib/api/membersApi";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
// import LibraryIconModal from "@/components/shared/Icons/LibraryIconModal";
// import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";
// import { getTeamIcon } from "@/components/shared/Teams/teamIcons";

// import SafeHtml from "@/components/shared/SafeHtml";
// import { toast } from "sonner";
// import { isHtmlEmpty } from "@/lib/utils/htmlUtils";
// import RichTextEditorModal from "@/components/shared/DetailsOverview/RichTextEditorModal";

// interface CreateProjectDrawerProps {
//   isOpen: boolean;
//   onClose: () => void;
//   conversationId?: string;
//   subjectSnapshot?: string;
//   initialStatusId?: string;
// }

// interface ProjectStatus {
//   id: string;
//   name: string;
//   color: string;
// }

// interface Team {
//   id: string;
//   name: string;
//   icon?: string;
// }

// interface Member {
//   id: string;
//   displayName?: string;
//   avatarUrl?: string;
// }

// interface ProjectLabel {
//   id: string;
//   icon?: string;
//   name: string;
//   color: string;
// }

// const CreateProjectDrawer = ({ 
//   isOpen, 
//   onClose, 
//   conversationId, 
//   subjectSnapshot,
//   initialStatusId
// }: CreateProjectDrawerProps) => {
//   const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
//   const [projectSummary, setProjectSummary] = useState("");
//   const [isIconModalOpen, setIsIconModalOpen] = useState(false);
//   const [selectedIconName, setSelectedIconName] = useState<string | null>(null);

//   // API Queries
//   const { data: statusesData, isLoading: isStatusesLoading } = useGetProjectStatusesQuery({});
//   const { data: teamsData, isLoading: isTeamsLoading } = useGetTeamsQuery({});
//   const { data: membersData, isLoading: isMembersLoading } = useGetMembersQuery({});
//   const { data: labelsData, isLoading: isLabelsLoading } = useGetProjectLabelsQuery({});

//   // Mutations
//   const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();

//   const {
//     register,
//     control,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm<FormData>({
//     defaultValues: {
//       projectName: "",
//       team: "",
//       priority: "",
//       label: "",
//       leads: "",
//       assignees: "",
//       status: initialStatusId || "",
//     },
//   });

//   // Handle local state resets
//   const resetLocalState = () => {
//     reset({
//       projectName: "",
//       team: "",
//       priority: "",
//       label: "",
//       leads: "",
//       assignees: "",
//       status: initialStatusId || "",
//     });
//     setProjectSummary("");
//     setSelectedIconName(null);
//   };

//   // Use useEffect only for initializing initialStatusId if it changes while already open
//   // This avoids cascading renders by checking if values are actually different or 
//   // simply by moving the bulk of resets to the close handle.
//   useEffect(() => {
//     if (isOpen) {
//       reset(prev => ({
//         ...prev,
//         status: initialStatusId || "",
//       }));
//     }
//   }, [isOpen, initialStatusId, reset]);

//   const handleClose = () => {
//     resetLocalState();
//     onClose();
//   };

//   const statusOptions = (statusesData?.data || []).map((status: ProjectStatus) => ({
//     value: status.id,
//     label: status.name,
//     color: status.color,
//   }));

//   const teamOptions = (teamsData?.data || []).map((team: Team) => ({
//     value: team.id,
//     label: team.name,
//     icon: getTeamIcon(team.icon || ""),
//   }));

//   const leadOptions = (membersData?.data || []).map((member: Member) => ({
//     value: member.id,
//     label: member.displayName || "Unknown",
//     avatar: member.avatarUrl,
//   }));

//   const memberOptions = (membersData?.data || []).map((member: Member) => ({
//     value: member.id,
//     label: member.displayName || "Unknown",
//     avatar: member.avatarUrl,
//   }));

//   const labelOptions = (labelsData?.data || []).map((label: ProjectLabel) => ({
//     value: label.id,
//     label: label.name,
//     color: label.color,
//     icon: getLibraryIcon(label.icon || ""),
//   }));

//   const handleOpenEditorModal = () => {
//     setIsEditorModalOpen(true);
//   };

//   const handleCloseEditorModal = () => {
//     setIsEditorModalOpen(false);
//   };

//   const handleSaveSummary = (content: string) => {
//     setProjectSummary(content);
//   };

//   const handleIconSelect = (iconName: string) => {
//     setSelectedIconName(iconName);
//     setIsIconModalOpen(false);
//   };

//   const handleRemoveIcon = (e: React.MouseEvent) => {
//     e.stopPropagation();
//     setSelectedIconName(null);
//   };

//   const onSubmit = async (data: FormData) => {
//     try {
//       const payload = {
//         name: data.projectName || null,
//         teamId: data.team || null,
//         statusId: data.status || null,
//         icon: selectedIconName || null,
//         shortSummary: projectSummary || null,
//         leadId: data.leads || null,
//         assignees: Array.isArray(data.assignees) ? data.assignees : (data.assignees ? [data.assignees] : []),
//         priority: (data.priority as 'low' | 'medium' | 'high') || null,
//         budget: data.budget ? Number(data.budget) : null,
//         description: data.description || null,
//         startDate: data.startDate || null,
//         endDate: data.endDate || null,
//         conversationId: conversationId || null,
//         subjectSnapshot: subjectSnapshot || null,
//       };

//       await createProject(payload).unwrap();
//       toast.success("Project created successfully");
//       handleClose();
//     } catch (error: unknown) {
//       toast.error((error as any)?.data?.message || "Failed to create project");
//     }
//   };

//   const isLoadingData = isStatusesLoading || isTeamsLoading || isMembersLoading || isLabelsLoading;

//   const projectIconComponent = useMemo(() => 
//     selectedIconName ? getLibraryIcon(selectedIconName) : null
//   , [selectedIconName]);

//   return (
//     <>
//       {/* Backdrop Overlay */}
//       {isOpen && (
//         <div
//           className="fixed inset-0 bg-black/15 z-40 transition-opacity duration-300"
//           onClick={handleClose}
//         />
//       )}

//       {/* Drawer */}
//       <div
//         className={`fixed right-0 top-0 h-full w-full sm:w-full md:w-[65%] lg:w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
//           }`}
//       >
//         <div className="flex items-center justify-between py-4.5 lg:py-6.5 px-4">
//           <p className="text-sm sm:text-base text-gray-950 font-medium">
//             Create New Projects
//           </p>
//           <button
//             onClick={handleClose}
//             className="text-gray-500 hover:text-gray-700 transition-colors"
//           >
//             <IoClose className="w-5 h-5 sm:w-6 sm:h-6" />
//           </button>
//         </div>

//         <hr className="border border-gray-200" />

//         <div className="px-4 py-4 sm:py-6 relative">
//           {isLoadingData && (
//             <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
//               <LoadingSpinner />
//             </div>
//           )}
//           <form
//             onSubmit={handleSubmit(onSubmit)}
//             className="flex flex-col gap-2"
//           >
//             <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 mb-6">
//               <p className="text-sm sm:text-base text-gray-950 sm:w-[126px]">Project Name</p>
//               <div className="flex flex-col gap-2 flex-1">
//                 <div className="flex items-center gap-1">
//                   {/*Project icon*/}
//                   <div 
//                     onClick={() => setIsIconModalOpen(true)}
//                     className="relative border border-gray-200 p-2 bg-gray-50 rounded-lg w-12 h-12 flex items-center justify-center shrink-0 cursor-pointer hover:bg-gray-100 transition-colors"
//                   >
//                    {projectIconComponent ? (
//                       React.createElement(projectIconComponent, { className: "w-6 h-6 text-blue-600" })
//                     ) : (
//                       <Image src={msIcon} alt="MS Icon" width={20} height={20} />
//                     )}
//                     {selectedIconName && (
//                       <button
//                         type="button"
//                         onClick={handleRemoveIcon}
//                         className="absolute -top-1 -right-1 text-red-500 hover:text-red-600 bg-white rounded-full p-0.5 shadow-sm"
//                       >
//                         <IoCloseCircle className="w-4 h-4" />
//                       </button>
//                     )}
//                   </div>
//                   <div className="flex-1">
//                     <input
//                       {...register("projectName", {
//                         required: "Project name is required",
//                       })}
//                       placeholder="Enter Project Name"
//                       className="w-full h-12 p-3.5 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
//                     />
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={handleOpenEditorModal}
//                   className="text-xs text-gray-500 hover:text-gray-700 w-full text-left cursor-pointer"
//                 >
//                   {!isHtmlEmpty(projectSummary) ? (
//                     <SafeHtml html={projectSummary} className="text-xs text-gray-500" />
//                   ) : (
//                     "Write a short summary"
//                   )}
//                 </button>
//                 {errors.projectName && (
//                   <p className="text-sm text-red-600 mt-1">
//                     {errors.projectName.message}
//                   </p>
//                 )}
//               </div>
//             </div>
//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Status</p>
//               <ReusableSelect
//                 options={statusOptions}
//                 control={control}
//                 name="status"
//                 error={errors?.status}
//                 placeholder="Select status"
//                 showIcons
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Team</p>
//               <ReusableSelect
//                 options={teamOptions}
//                 control={control}
//                 name="team"
//                 error={errors?.team}
//                 leftIcon={teamIcon}
//                 showIcons={!!teamOptions.find((t: any) => t.icon)}
//                 placeholder="Select team"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Lead</p>
//               <ReusableSelect
//                 options={leadOptions}
//                 control={control}
//                 name="leads"
//                 error={errors?.leads}
//                 leftIcon={UserIconSVGComponent}
//                 showAvatars
//                 enableSearch
//                 searchPlaceholder="Search lead..."
//                 placeholder="Lead"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Members</p>
//               <ReusableSelect
//                 options={memberOptions}
//                 control={control}
//                 name="assignees"
//                 error={errors?.assignees}
//                 leftIcon={UserIconSVGComponent}
//                 showAvatars
//                 enableSearch
//                 multiSelect
//                 searchPlaceholder="Search members..."
//                 placeholder="Select members"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Start Date</p>
//               <ReusableDatePicker
//                 control={control}
//                 name="startDate"
//                 error={errors?.startDate}
//                 placeholder="Select"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">End Date</p>
//               <ReusableDatePicker
//                 control={control}
//                 name="endDate"
//                 error={errors?.endDate}
//                 placeholder="Select"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Priority</p>
//               <ReusableSelect
//                 options={priorityOptions}
//                 control={control}
//                 name="priority"
//                 error={errors?.priority}
//                 placeholder="No priority"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Label</p>
//               <ReusableSelect
//                 options={labelOptions}
//                 control={control}
//                 name="label"
//                 error={errors?.label}
//                 showIcons
//                 placeholder="Select label"
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
//               <p className="text-sm sm:text-base sm:w-[126px]">Budget</p>
//               <ReusableInput
//                 placeholder="Enter a budget"
//                 register={register}
//                 name="budget"
//                 error={errors?.budget}
//                 className="flex-1"
//               />
//             </div>

//             <div className="flex flex-col gap-1">
//               <p className="text-sm sm:text-base">Add Description</p>
//               <textarea
//                 {...register("description")}
//                 placeholder="Write description"
//                 className="w-full h-20 sm:h-12 rounded-lg border border-gray-200 p-3.5 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 resize-none"
//               />
//               {errors?.description && (
//                 <p className="text-sm text-red-600 mt-1">
//                   {errors?.description?.message}
//                 </p>
//               )}
//             </div>

//             <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-between mt-6 sm:mt-8">
//               <button
//                 type="button"
//                 onClick={handleClose}
//                 className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium transition-colors flex items-center justify-center order-2 sm:order-1"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={isCreating || isLoadingData}
//                 className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm flex items-center justify-center transition-colors order-1 sm:order-2"
//               >
//                 {isCreating ? <LoadingSpinner className="h-4 w-4" iconClassName="w-4 h-4 text-white" /> : "Create"}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>

//       <RichTextEditorModal
//         isOpen={isEditorModalOpen}
//         onClose={handleCloseEditorModal}
//         onSave={handleSaveSummary}
//         initialContent={projectSummary}
//         title="Edit Summary"
//         placeholder="Write a short summary"
//       />
//       <LibraryIconModal
//         isOpen={isIconModalOpen}
//         onClose={() => setIsIconModalOpen(false)}
//         onSelect={handleIconSelect}
//         selectedIcon={selectedIconName || undefined}
//       />
//     </>
//   );
// };

// export default CreateProjectDrawer;
