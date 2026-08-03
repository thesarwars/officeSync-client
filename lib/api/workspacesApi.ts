import { baseApi } from "./baseApi";

export type WorkspaceRole = "owner" | "admin" | "manager" | "member" | "guest";
export type WorkspaceStatus = "active" | "invited" | "removed";

/** One workspace the current user belongs to (GET /workspaces item). */
export interface Workspace {
  id: string;
  name: string;
  icon: string | null;
  role: WorkspaceRole;
  status: WorkspaceStatus;
}

export interface CreateWorkspaceRequest {
  name: string;
  companyType?: string;
  teamSize?: string;
}

export interface ActiveWorkspace {
  tenantId: string;
  role: WorkspaceRole;
}

/** POST /workspaces/switch response: tokens scoped to the target + the active context. */
export interface SwitchWorkspaceResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  activeWorkspace: ActiveWorkspace;
}

/**
 * Workspaces slice (EPIC-01). The switcher UI wiring lands in STORY-012; this
 * exposes the list query and create mutation. Responses come wrapped in the API
 * envelope ({ data }), so transformResponse unwraps to the payload.
 */
export const workspacesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyWorkspaces: builder.query<Workspace[], void>({
      query: () => ({ url: "/workspaces", method: "GET" }),
      transformResponse: (response: { data?: Workspace[] } | Workspace[]): Workspace[] =>
        (response as { data?: Workspace[] }).data ?? (response as Workspace[]),
      providesTags: ["Workspace"],
    }),

    createWorkspace: builder.mutation<Workspace, CreateWorkspaceRequest>({
      query: (data) => ({ url: "/workspaces", method: "POST", data }),
      transformResponse: (response: { data?: Workspace } | Workspace): Workspace =>
        (response as { data?: Workspace }).data ?? (response as Workspace),
      invalidatesTags: ["Workspace"],
    }),

    // No invalidatesTags: the caller follows a switch with a full resetApiState().
    switchWorkspace: builder.mutation<SwitchWorkspaceResponse, { workspaceId: string }>({
      query: (data) => ({ url: "/workspaces/switch", method: "POST", data }),
      transformResponse: (response: { data?: SwitchWorkspaceResponse } | SwitchWorkspaceResponse): SwitchWorkspaceResponse =>
        (response as { data?: SwitchWorkspaceResponse }).data ?? (response as SwitchWorkspaceResponse),
    }),
  }),
});

export const { useGetMyWorkspacesQuery, useCreateWorkspaceMutation, useSwitchWorkspaceMutation } = workspacesApi;
