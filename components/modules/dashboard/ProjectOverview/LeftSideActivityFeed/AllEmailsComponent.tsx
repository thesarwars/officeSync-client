import React, { useState } from "react";
import profile1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile1.png";
import profile2 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile2.png";
import profile3 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile3.png";
import profile4 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/profile4.png";
import Image from "next/image";
import CreateNewTaskModalWithFewFields from "@/components/shared/TaskModal/CreateNewTaskModalWithFewFields";

const AllEmailsComponent = () => {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const tasks = [
    {
      id: 1,
      name: "Jaxson Bergson",
      avatar: profile1,
      time: "Tue, Jul 30, 05:58 PM",
      showButton: false,
    },
    {
      id: 2,
      name: "Makenna Kenter",
      avatar: profile2,
      time: "Tue, Jul 30, 05:56 PM",
      showButton: true,
    },
    {
      id: 3,
      name: "Jaylon Rosser",
      avatar: profile3,
      time: "Tue, Jul 30, 05:58 PM",
      showButton: true,
    },
    {
      id: 4,
      name: "Omar Gouse",
      avatar: profile4,
      time: "Tue, Jul 30, 05:56 PM",
      showButton: true,
    },
    {
      id: 5,
      name: "Chance Bator",
      avatar: profile1,
      time: "Tue, Jul 30, 05:58 PM",
      showButton: true,
    },
  ];

  return (
    <div className="bg-white ">
      <div className=" py-4 ">
        <h2 className="text-lg font-semibold text-gray-900 px-4">
          Website Design Updates
        </h2>
      </div>

      <div className="divide-y divide-gray-200">
        {tasks.map((task) => (
          <div
            key={task.id}
            className=" py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3 px-4">
              <Image
                src={task.avatar}
                alt={task.name}
                width={40}
                height={40}
                className="w-10 h-10 rounded-full shrink-0"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {task.name}
                  </h3>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-500">{task.time}</span>
                    {task.showButton && (
                      <button
                        onClick={() => setIsTaskModalOpen(true)}
                        className="bg-blue-600  hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <span className="text-sm">+</span>
                        Convert to task
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  Task is assigned but has not yet begun. All prerequisites,
                  such as approvals, dffsddf materials, or workforce, are being
                  prepared./
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      <CreateNewTaskModalWithFewFields
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />
    </div>
  );
};

export default AllEmailsComponent;
