import React, { useState, useRef } from "react";
import { FaPlus } from "react-icons/fa6";
import { HiOutlineDotsVertical, HiX } from "react-icons/hi";
import Image from "next/image";
import atRiskIcon from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/atRiskIcon.png";
import member1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";

import { useCreateProjectUpdateMutation } from "@/lib/api/projectsApi";
import { useGetProjectUpdateTypesQuery } from "@/lib/api/settingsApi";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ProjectUpdateDropdown from "@/components/shared/Dropdown/ProjectUpdateDropdown";
import { useUploadFileMutation } from "@/lib/api/fileApi";

const iconOptions = [
  { value: "on-track", component: OnTrackSVGComponent, label: "On Track" },
  { value: "at-risk", component: AtRiskSVGComponent, label: "At Risk" },
  { value: "off-track", component: OffTrackSVGComponent, label: "Off Track" },
];

const AllActivitiesComponent = () => {
  const params = useParams();
  const projectId = params?.id as string;

  const [updateText, setUpdateText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [selectedUpdate, setSelectedUpdate] = useState(""); 
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);

  const { data: updateTypesResponse, isLoading: isLoadingTypes } = useGetProjectUpdateTypesQuery(undefined);
  const [createProjectUpdate, { isLoading: isCreating }] = useCreateProjectUpdateMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();

  const updateTypes = React.useMemo(() => updateTypesResponse?.data || [], [updateTypesResponse]);

  // Set default update type once loaded
  React.useEffect(() => {
    if (updateTypes.length > 0 && !selectedUpdate) {
        const atRiskType = updateTypes.find((t: { icon: string }) => t.icon === "at-risk") || updateTypes[0];
        setSelectedUpdate(atRiskType.id);
    }
  }, [updateTypes, selectedUpdate]);

  const handlePostUpdate = async () => {
    if (!updateText.trim()) {
        toast.error("Please enter a project update.");
        return;
    }
    if (!selectedUpdate) {
        toast.error("Please select a status.");
        return;
    }

    try {
        const response = await createProjectUpdate({
            id: projectId,
            data: {
                updateTypeId: selectedUpdate,
                body: updateText,
            }
        }).unwrap();
        
        const projectUpdateId = response.data?.id || response.id;

        if (attachedFiles.length > 0 && projectUpdateId) {
            for (const file of attachedFiles) {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("source", "project_update");
                formData.append("projectId", projectId);
                formData.append("projectUpdateId", projectUpdateId);
                
                try {
                    await uploadFile(formData).unwrap();
                } catch (uploadErr) {
                    console.error(`Failed to upload file ${file.name}:`, uploadErr);
                    toast.error(`Failed to upload ${file.name}`);
                }
            }
        }
        
        toast.success("Project update posted successfully!");
        setUpdateText("");
        setAttachedFiles([]);
        setIsInputFocused(false);
    } catch (error: unknown) {
        const errorMessage = (error as { data?: { message?: string } })?.data?.message || "Failed to post update.";
        toast.error(errorMessage);
        console.error("Post Update Error:", error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const currentUpdateType = updateTypes.find((t: { id: string }) => t.id === selectedUpdate);
  const IconComponent = iconOptions.find(opt => opt.value === currentUpdateType?.icon)?.component || AtRiskSVGComponent;
  return (
    <div className="flex flex-col h-full w-full">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto sm:p-6 p-3">
        <div className="space-y-4">
          {/* No Tasks Card */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 flex items-center justify-center bg-[#dcfce7] rounded-lg shrink-0">
              <TaskSVGComponent color="#059669" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 mb-1">No new tasks</h3>
              <p className="text-sm text-gray-500">
                All tasks are done - You&apos;ve earned a break!
              </p>
            </div>
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="sm:px-4 px-2 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
            >
              <FaPlus /> <span className="hidden sm:inline">New Task</span>
            </button>
          </div>

          {/* Latest Updates */}
          <div className="border border-gray-200 bg-[#f6f6f6] rounded-lg sm:p-5 p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900 text-sm sm:text-base">Latest Updates</h3>
              <button className="p-1 hover:bg-gray-100 rounded">
                <HiOutlineDotsVertical className="text-gray-600 text-sm sm:text-base" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur
              sed faucibus tellus, eget elementum arcu. Praesent metus est.
            </p>
            <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap">
              <div className="flex items-center gap-1 sm:gap-2 bg-yellow-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border border-yellow-200">
                <Image src={atRiskIcon} alt="At Risk" width={12} height={12} className="sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium text-yellow-700 whitespace-nowrap">
                  At Risk
                </span>
              </div>
              <span className="text-gray-400 hidden sm:inline">•</span>
              <div className="flex items-center gap-1 sm:gap-2">
                <Image
                  src={member1}
                  alt="Member 1"
                  width={20}
                  height={20}
                  className="rounded-full sm:w-6 sm:h-6"
                />
                <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Member 1</span>
              </div>
              <span className="text-gray-400 hidden sm:inline">•</span>
              <span className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">Jul 25</span>
            </div>
          </div>
        </div>
      </div>

      {/* Update Input - Fixed at bottom */}
      <div className="shrink-0 sm:px-6 px-3 pb-3 sm:pb-6">
        <div className=" bg-white border border-gray-200 rounded-xl shadow-sm">
          <div className="px-4 pt-4 border-b border-gray-200">
            <textarea
              placeholder="Write a project update..."
              className="w-full text-gray-800 placeholder-gray-500 bg-transparent focus:outline-none resize-none text-sm transition-all duration-200"
              rows={isInputFocused ? 3 : 1}
              value={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
              onFocus={() => setIsInputFocused(true)}
            />
          </div>

          {/* File Preview */}
          {attachedFiles.length > 0 && (
            <div className="px-4 py-2 border-b border-gray-200">
              <div className="flex flex-wrap gap-2">
                {attachedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md"
                  >
                    <span className="text-sm text-gray-700 max-w-[200px] truncate">{file.name}</span>
                    <button
                      onClick={() => removeFile(index)}
                      className="text-gray-500 hover:text-red-500"
                    >
                      <HiX size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post Update Button */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-2">
              {/* Project Status Dropdown */}
              <div className="relative">
                <button
                  ref={statusButtonRef}
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                  className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-md border border-yellow-200 hover:bg-yellow-100 min-w-[40px] justify-center"
                  disabled={isLoadingTypes || isCreating}
                >
                  {isLoadingTypes ? (
                    <LoadingSpinner className="h-auto" iconClassName="w-4 h-4 text-yellow-600" />
                  ) : (
                    <>
                      <IconComponent />
                      <span className="text-sm font-medium text-yellow-800 hidden sm:inline">
                        {currentUpdateType?.name || "Select Status"}
                      </span>
                    </>
                  )}
                </button>

                <ProjectUpdateDropdown
                  isOpen={showStatusDropdown}
                  onClose={() => setShowStatusDropdown(false)}
                  selectedUpdate={selectedUpdate}
                  onSelectUpdate={setSelectedUpdate}
                  buttonRef={statusButtonRef}
                />
              </div>
              <button
                className="p-2 text-gray-600 rounded-md hover:bg-gray-100"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCreating || isUploading}
              >
                <AttachmentSVGComponent />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            <button
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              onClick={handlePostUpdate}
              disabled={isCreating || isUploading}
            >
              {(isCreating || isUploading) && <LoadingSpinner className="h-auto" iconClassName="w-4 h-4 text-white" />}
              Post Update
            </button>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={projectId}
      />
    </div>
  );
};

export default AllActivitiesComponent;
