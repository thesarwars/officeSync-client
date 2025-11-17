import React from "react";
import { FaPlus } from "react-icons/fa6";

const ResourcesComponent = () => {
  return (
    <div className="px-4 pb-4 pt-3 space-y-3">
      <button className="w-full flex items-center gap-2 px-4 py-3 border  border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600">
        <FaPlus size={14} />
        <span className="text-sm ">Enter Document URL</span>
      </button>
      <button className="w-full px-4 py-5 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 text-sm">
        Upload a Document
      </button>
    </div>
  );
};

export default ResourcesComponent;
