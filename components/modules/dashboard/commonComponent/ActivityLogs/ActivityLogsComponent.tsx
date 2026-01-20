import ActivityLogItem from "./ActivityLogItem";
import { ActivityLog } from "../../../../../types/ActivityLogs";
import { LoadingSpinner } from "../../../../ui/LoadingSpinner";

interface ActivityLogsComponentProps {
  activities: ActivityLog[];
  isLoadingMore: boolean;
  observerRef: React.RefObject<HTMLDivElement | null>;
}

const ActivityLogsComponent: React.FC<ActivityLogsComponentProps> = ({
  activities,
  isLoadingMore,
  observerRef,
}) => {
  return (
    <div className="px-4 pb-4 border-b border-gray-200">
      {/* <div className="flex justify-end mb-3">
        <button className="text-sm border border-gray-200 px-3 py-1 rounded-lg text-gray-700 hover:bg-gray-50">
          Show All
        </button>
      </div> */}
      <div className="space-y-4 pt-2">
        {activities.map((activity) => (
          <ActivityLogItem key={activity.id} activity={activity} />
        ))}

        {/* Sentinel element for infinite scroll */}
        <div ref={observerRef} className="h-4 w-full" />

        {isLoadingMore && (
          <div className="flex justify-center py-2">
            <LoadingSpinner className="h-8" iconClassName="w-6 h-6 text-blue-500" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogsComponent;

