"use client";
import React, { useState } from "react";
import { FaCheck } from "react-icons/fa6";
import { FaXmark } from "react-icons/fa6";
import { GoArrowDown } from "react-icons/go";
import labelBag from "@/public/assets/settings/labelIcon/bag.png";
import { BsThreeDotsVertical } from "react-icons/bs";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image, { StaticImageData } from "next/image";
import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import LabelIconsModal from "@/components/shared/Labels/LabelIconsModal";
import { getLabelIcon } from "@/components/shared/Labels/labelIcons";

interface LabelData {
  icon: string | StaticImageData;
  name: string;
  usage: string;
  lastApplied: string;
  created: string;
}

const demoLabelsData: LabelData[] = [
  {
    icon: "Business",
    name: "Bug",
    usage: "01",
    lastApplied: "1 Hour Ago",
    created: "Jan 21",
  },
  {
    icon: "Code",
    name: "Feature",
    usage: "05",
    lastApplied: "2 Hour Ago",
    created: "Jun 25",
  },
];

const LabelPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [labels, setLabels] = useState<LabelData[]>(demoLabelsData);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("");
  const [showIconModal, setShowIconModal] = useState(false);

  const handleAddNewLabel = () => {
    setIsAddingNew(true);
    setSelectedIcon("");
    setShowIconModal(false);
  };

  const handleSaveNewLabel = () => {
    if (newLabelName.trim()) {
      const isDuplicate = labels.some(
        (label) =>
          label.name.toLowerCase() === newLabelName.trim().toLowerCase()
      );
      if (isDuplicate) {
        alert("A label with this name already exists");
        return;
      }
      const newLabel: LabelData = {
        icon: selectedIcon || labelBag,
        name: newLabelName,
        usage: "00",
        lastApplied: "Never",
        created: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      };
      setLabels([newLabel, ...labels]);
      setNewLabelName("");
      setSelectedIcon("");
      setIsAddingNew(false);
    }
  };

  const handleIconSelect = (iconName: string) => {
    setSelectedIcon(iconName);
    setShowIconModal(false);
  };

  const handleCancelNewLabel = () => {
    setNewLabelName("");
    setSelectedIcon("");
    setShowIconModal(false);
    setIsAddingNew(false);
  };

  const searchedLabels = labels.filter((label) =>
    label.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <MobileBackButton
        title="Label"
        actionButton={
          <button
            onClick={handleAddNewLabel}
            className="w-[127px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            aria-label="New Label"
          >
            <LuPlus className="w-5 h-5" />
            <span>New Label</span>
          </button>
        }
      />
      <div className="flex flex-col lg:pt-5">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Task Labels
        </h1>

        {/* Search and New Label Button Section */}
        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-[320px] h-10">
            <LuSearch
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Filter by Name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          {/* Desktop New Label Button */}
          <div className="hidden lg:block">
            <button
              onClick={handleAddNewLabel}
              className="w-[127px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <LuPlus className="w-5 h-5" />
              <span>New Label</span>
            </button>
          </div>
        </div>

        {/* Labels Table with Horizontal Scroll */}
        <div className="w-full bg-white">
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Table Header */}
              <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-1 text-sm font-medium text-gray-950">
                  Name
                  <GoArrowDown className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-950">Usage</div>
                <div className="text-sm font-medium text-gray-950">Last Applied</div>
                <div className="text-sm font-medium text-gray-950">Created</div>
              </div>

              {/* Add New Label Row */}
              {isAddingNew && (
                <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 bg-black/5 items-center">
                  {/* Name Column */}
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowIconModal(true)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors border border-gray-200 "
                      >
                        {selectedIcon ? (
                          <span className="text-lg text-gray-900">
                            {React.createElement(
                              getLabelIcon(selectedIcon) || "span"
                            )}
                          </span>
                        ) : (
                          <Image
                            src={labelBag}
                            alt="Label icon"
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full"
                          />
                        )}
                      </button>
                      <LabelIconsModal
                        isOpen={showIconModal}
                        onClose={() => setShowIconModal(false)}
                        onSelect={handleIconSelect}
                        selectedIcon={selectedIcon}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Label Name"
                      value={newLabelName}
                      onChange={(e) => setNewLabelName(e.target.value)}
                      autoFocus
                      className="flex-1 text-sm text-gray-400 bg-transparent border-none outline-none placeholder:text-gray-400"
                    />
                  </div>

                  {/* Empty Columns */}
                  <div></div>
                  <div></div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={handleCancelNewLabel}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                      <FaXmark className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                      onClick={handleSaveNewLabel}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                      <FaCheck className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              )}

              {/* Label Rows */}
              {searchedLabels.map((label, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-[2fr_1fr_1.5fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${index % 2 === 1 ? "bg-black/5" : ""
                    }`}
                >
                  {/* Name Column */}
                  <div className="flex items-center gap-2">
                    {typeof label.icon === "string" ? (
                      <span className="text-lg w-8 h-8 flex items-center justify-center text-gray-600">
                        {React.createElement(
                          getLabelIcon(label.icon) || "span"
                        )}
                      </span>
                    ) : (
                      <Image
                        src={label.icon}
                        alt={label.name}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <span className="text-sm text-gray-950">{label.name}</span>
                  </div>

                  {/* Usage Column */}
                  <div className="text-sm text-gray-950">{label.usage}</div>

                  {/* Last Applied Column */}
                  <div className="text-sm text-gray-950">{label.lastApplied}</div>

                  {/* Created Column */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-950">{label.created}</span>
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                      <BsThreeDotsVertical className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

export default LabelPage;
