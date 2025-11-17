import React from "react";

const ActivityLogsComponent = () => {
  const activities = [
    {
      id: 1,
      icon: "🕐",
      text: "Team Member 1 changed priority Urgent to High",
      date: "Jul 23",
    },
    {
      id: 2,
      icon: "📊",
      text: "Team Member 1 Marked this project as no longer blocked by project ms office.",
      date: "Jul 23",
    },
    {
      id: 3,
      icon: "📄",
      text: "Team Member changed priority Urgent to High",
      date: "Jul 23",
    },
  ];

  return (
    <div className="px-4 pb-4 border-b border-gray-200">
      <div className="flex justify-end mb-3">
        <button className="text-sm border border-gray-200 px-3 py-1 rounded-lg text-gray-700 hover:bg-gray-50">
          Show All
        </button>
      </div>
      <div className="space-y-3 pt-2">
        {activities.map((activity) => (
          <div key={activity.id} className="flex  justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                {activity.icon}
              </div>
              <p className="text-sm text-gray-700 ">{activity.text}</p>
            </div>
            <p className="text-xs text-gray-500 w-14 flex justify-end">
              {activity.date}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ActivityLogsComponent;
