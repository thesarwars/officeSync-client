import React, { memo } from "react";
import { ActivityLog } from "../../../../../types/ActivityLogs";
import { getActivityContent } from "../../../../../lib/utils/getActivityContent";

interface ActivityLogItemProps {
  activity: ActivityLog;
}

const ActivityLogItem = memo(({ activity }: ActivityLogItemProps) => {
  const { icon, text, date } = getActivityContent(activity);

  return (
    <div className="flex justify-between items-center gap-4 py-1.5">

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 shrink-0 border border-gray-100">
          <span className="text-lg flex items-center justify-center">{icon}</span>
        </div>
        <div className="text-sm text-gray-700 leading-snug">{text}</div>
      </div>
      <p className="text-xs text-gray-500 w-14 flex justify-end shrink-0 pt-0.5">
        {date}
      </p>
    </div>
  );
});

ActivityLogItem.displayName = "ActivityLogItem";

export default ActivityLogItem;
