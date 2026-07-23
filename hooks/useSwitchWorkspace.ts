"use client";

import { baseApi } from "@/lib/api/baseApi";
import {
  useSwitchWorkspaceMutation,
  type SwitchWorkspaceResponse,
} from "@/lib/api/workspacesApi";
import { useAppDispatch } from "@/lib/hook";
import { disconnectSocket, getSocket } from "@/lib/socket";
import { updateUser } from "@/lib/slice/userSlice";
import { setTokenInCookies } from "@/services/authServices";

/**
 * Switches the active workspace end-to-end:
 *  1. call POST /workspaces/switch → tokens scoped to the target,
 *  2. persist the new tokens (the axios interceptor reads them per request),
 *  3. mirror the new active workspace in redux,
 *  4. reset the RTK Query cache so no cross-workspace data lingers,
 *  5. reconnect the socket with the new token.
 *
 * Order matters: the token is stored before resetApiState so the refetches it
 * triggers are already scoped to the new workspace.
 */
export function useSwitchWorkspace() {
  const dispatch = useAppDispatch();
  const [switchWorkspace, { isLoading }] = useSwitchWorkspaceMutation();

  const switchTo = async (workspaceId: string): Promise<SwitchWorkspaceResponse> => {
    const result = await switchWorkspace({ workspaceId }).unwrap();

    await setTokenInCookies(result.accessToken, result.refreshToken);
    dispatch(
      updateUser({
        tenantId: result.activeWorkspace.tenantId,
        role: result.activeWorkspace.role,
      }),
    );
    dispatch(baseApi.util.resetApiState());

    disconnectSocket();
    getSocket(result.accessToken);

    return result;
  };

  return { switchTo, isLoading };
}
