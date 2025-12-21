
import { axiosBaseQuery } from "@/helpers/axios/axiosBaseQuery";
import { createApi } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: axiosBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  }),
 
  endpoints: () => ({}),
  tagTypes: ["Auth", "Onboarding", "Integration"],


  //  baseUrl: `${process.env.NEXT_PUBLIC_BASE_API}`,
  // credentials: "include", //set refresh token in cookie
  // //to send accessToken with each request
  //   prepareHeaders: (headers, { getState }) => {
  //   const token = (getState() as RootState).auth.token;
  //   if (token) {
  //     headers.set("authorization", `Bearer ${token}`);
  //   }
  //   return headers;
  // },
});
