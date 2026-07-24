
import { axiosBaseQuery } from "@/helpers/axios/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: axiosBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  }),

 
 
  endpoints: () => ({}),
  tagTypes: ["Auth", "Onboarding", "Integration", "Email", "Settings", "Members", "Invite", "Team", "Workspace", "Guest", "Billing", "Project", "Task", "Calendar", "Reminder", "Notification", "Chat",
    "ChatList",
    "ChatMessages",
    "UnreadCount",
    "Timeline",
    "emailList",
    "emailMessage",
    "EmailUnreadCount",
    "Conversation",
    "ProjectLinkedEmail",
    "ProjectFiles",
    "TaskFiles",
    "TaskActivityLog",
    "TaskActiveLabels",
    "TaskNotes",
    "ProjectNotes",
    "SingleProject",
    "SingleTask",
    "SubTask",
    "TaskLinkedEmail",
    "TaskComment",
    "ProjectActivityLog",
    // "ProjectLabels",
    "ProjectActiveLabels",
    "ProjectUpdates"
  ],



});
