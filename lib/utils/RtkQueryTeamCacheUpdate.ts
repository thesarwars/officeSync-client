/* eslint-disable @typescript-eslint/no-explicit-any */
import { teamsApi } from "../api/teamsApi";
import { AppDispatch } from "@/lib/store";

/**
 * Manually adds a new team to the RTK Query cache.
 */
export const addTeamToCache = (dispatch: AppDispatch, newTeam: any) => {
  dispatch(
    teamsApi.util.updateQueryData("getTeams", undefined, (draft: any) => {
      const teams = draft?.data || draft || [];
      const exists = Array.isArray(teams) ? teams.some((t: any) => t.id === newTeam.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(newTeam);
        } else if (draft?.data) {
          draft.data.unshift(newTeam);
        }
      }
    })
  );
};

/**
 * Manually updates a team in the RTK Query cache.
 */
export const updateTeamInCache = (dispatch: AppDispatch, updatedTeam: any) => {
  dispatch(
    teamsApi.util.updateQueryData("getTeams", undefined, (draft: any) => {
      const teams = draft?.data || draft || [];
      if (Array.isArray(teams)) {
        const index = teams.findIndex((t: any) => t.id === updatedTeam.id);
        if (index !== -1) {
          Object.assign(teams[index], updatedTeam);
        }
      }
    })
  );

  // Also update single team cache if it exists
  dispatch(
    teamsApi.util.updateQueryData("getTeamById", updatedTeam.id, (draft: any) => {
      if (draft) {
        Object.assign(draft, updatedTeam);
      }
    })
  );
};

/**
 * Manually removes a team from the RTK Query cache.
 */
export const removeTeamFromCache = (dispatch: AppDispatch, teamId: string | number) => {
  dispatch(
    teamsApi.util.updateQueryData("getTeams", undefined, (draft: any) => {
      const teams = draft?.data || draft || [];
      if (Array.isArray(teams)) {
        const index = teams.findIndex((t: any) => t.id === teamId);
        if (index !== -1) {
          teams.splice(index, 1);
        }
      }
    })
  );
};
