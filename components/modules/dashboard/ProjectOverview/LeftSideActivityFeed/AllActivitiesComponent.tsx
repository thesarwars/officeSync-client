import React, { useState, useRef } from "react";
import { FaPlus } from "react-icons/fa6";
import { HiOutlineDotsVertical, HiX } from "react-icons/hi";
import Image from "next/image";
import atRiskIcon from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/atRiskIcon.png";
import member1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import TaskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Task";
import AttachmentSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/Attachment";
import OffTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OffTrack";
import OnTrackSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/OnTrack";
import AtRiskSVGComponent from "@/public/assets/dashboard-svg/ProjectsIcon/AtRisk";

const projectStatuses = [
  { id: 1, name: "On Track", icon: "on-track", component: OnTrackSVGComponent },
  { id: 2, name: "At Risk", icon: "at-risk", component: AtRiskSVGComponent },
  {
    id: 3,
    name: "Off Track",
    icon: "off-track",
    component: OffTrackSVGComponent,
  },
];

const AllActivitiesComponent = () => {
  const [updateText, setUpdateText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [selectedStatus, setSelectedStatus] = useState(projectStatuses[1]); // Default to "At Risk"
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePostUpdate = () => {
    const data = {
      text: updateText,
      files: attachedFiles,
      timestamp: new Date().toISOString(),
      status: selectedStatus.name,
    };
    console.log("Post Update Data:", data);
    setUpdateText("");
    setAttachedFiles([]);
  };

  const handleStatusSelect = (status: (typeof projectStatuses)[0]) => {
    setSelectedStatus(status);
    setShowStatusDropdown(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };
  return (
    <div className="flex flex-col h-full w-full">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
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
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium flex items-center gap-2">
              <FaPlus /> New Task
            </button>
          </div>

          {/* Latest Updates */}
          <div className="border border-gray-200 bg-[#f6f6f6] rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900">Latest Updates</h3>
              <button className="p-1 hover:bg-gray-100 rounded">
                <HiOutlineDotsVertical className="text-gray-600" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur
              sed faucibus tellus, eget elementum arcu. Praesent metus est.
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
                <Image src={atRiskIcon} alt="At Risk" width={16} height={16} />
                <span className="text-sm font-medium text-yellow-700">
                  At Risk
                </span>
              </div>
              <span className="text-gray-400">•</span>
              <div className="flex items-center gap-2">
                <Image
                  src={member1}
                  alt="Member 1"
                  width={24}
                  height={24}
                  className="rounded-full"
                />
                <span className="text-sm text-gray-600">Member 1</span>
              </div>
              <span className="text-gray-400">•</span>
              <span className="text-sm text-gray-500">Jul 25</span>
            </div>
          </div>
        </div>
      </div>

      {/* Update Input - Fixed at bottom */}
      <div className="shrink-0 px-6 pb-6">
        <div className=" bg-white border border-gray-200 rounded-xl shadow-sm">
          <div className="px-4 pt-4 border-b border-gray-200">
            <textarea
              placeholder="Write a project update..."
              className="w-full text-gray-800 placeholder-gray-500 bg-transparent focus:outline-none resize-none"
              rows={2}
              value={updateText}
              onChange={(e) => setUpdateText(e.target.value)}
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
                    <span className="text-sm text-gray-700">{file.name}</span>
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
                  onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                  className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-md border border-yellow-200 hover:bg-yellow-100"
                >
                  <selectedStatus.component />
                  <span className="text-sm font-medium text-yellow-800">
                    {selectedStatus.name}
                  </span>
                </button>

                {showStatusDropdown && (
                  <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-40 z-50 ">
                    {projectStatuses.map((status) => {
                      const StatusIcon = status.component;
                      return (
                        <button
                          key={status.id}
                          onClick={() => handleStatusSelect(status)}
                          className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-left"
                        >
                          <StatusIcon />
                          <span className="text-sm">{status.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <button
                className="p-2 text-gray-600 rounded-md hover:bg-gray-100"
                onClick={() => fileInputRef.current?.click()}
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
              className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              onClick={handlePostUpdate}
            >
              Post Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllActivitiesComponent;
