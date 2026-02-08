
import { axiosBaseQuery } from "@/helpers/axios/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: axiosBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  }),

  // refetchOnFocus: true,      // Do refetch when window is focused
  // refetchOnReconnect: true,  // Do refetch when network is reconnected
 
  endpoints: () => ({}),
  tagTypes: ["Auth", "Onboarding", "Integration", "Email", "Settings", "Members", "Invite", "Team", "Project", "Task", "Calendar", "Reminder", "Notification", "Chat", "ChatList", "ChatMessages"],



});
