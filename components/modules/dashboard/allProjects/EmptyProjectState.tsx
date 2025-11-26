/* eslint-disable @typescript-eslint/no-explicit-any */

import illustrator from "@/public/assets/dashboard-svg/ProjectsIcon/Illustrator.png";
import Image from "next/image";
import { LuPlus } from "react-icons/lu";

const EmptyProjectState = ({ onCreateProject }: any) => {
  return (
    <div className="flex flex-col items-center justify-center py-20  bg-white rounded-lg w-full h-full">
      <div className="w-[215px] h-[142px] mb-6">
        <Image
          src={illustrator}
          alt="Empty projects illustration"
          width={215}
          height={142}
          className="w-full h-full object-contain"
        />
      </div>

      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Create your new project right here!
      </h3>

      <button
        onClick={onCreateProject}
        className="mt-4 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center gap-2 transition-colors"
      >
        <LuPlus className="w-5 h-5" />
        <span>Create New Project</span>
      </button>
    </div>
  );
};
export default EmptyProjectState;
