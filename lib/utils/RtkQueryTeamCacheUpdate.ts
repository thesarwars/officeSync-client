/* eslint-disable @typescript-eslint/no-explicit-any */
import { teamsApi } from "../api/teamsApi";
import { AppDispatch } from "@/lib/store";

/**
 * Manually adds a new team to the RTK Query cache.
 */
export const addTeamToCache = (dispatch: AppDispatch, newTeam: any) => {
  // Add to both undefined and { deletedOnly: false } caches
  [undefined, { deletedOnly: false }].forEach((args) => {
    dispatch(
      teamsApi.util.updateQueryData("getTeams", args as any, (draft: any) => {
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
  });
};

/**
 * Manually updates a team in the RTK Query cache.
 */
export const updateTeamInCache = (dispatch: AppDispatch, updatedTeam: any) => {
  // Update in all variants of getTeams
  [undefined, { deletedOnly: false }, { deletedOnly: true }].forEach((args) => {
    dispatch(
      teamsApi.util.updateQueryData("getTeams", args as any, (draft: any) => {
        const teams = draft?.data || draft || [];
        if (Array.isArray(teams)) {
          const index = teams.findIndex((t: any) => t.id === updatedTeam.id);
          if (index !== -1) {
            Object.assign(teams[index], updatedTeam);
          }
        }
      })
    );
  });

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
  [undefined, { deletedOnly: false }].forEach((args) => {
    dispatch(
      teamsApi.util.updateQueryData("getTeams", args as any, (draft: any) => {
        const teams = draft?.data || draft || [];
        if (Array.isArray(teams)) {
          const index = teams.findIndex((t: any) => t.id === teamId);
          if (index !== -1) {
            teams.splice(index, 1);
          }
        }
      })
    );
  });
};

/**
 * Manually restores a team in the RTK Query cache.
 */
export const restoreTeamInCache = (dispatch: AppDispatch, restoredTeam: any) => {
  // 1. Remove from archive cache
  dispatch(
    teamsApi.util.updateQueryData("getTeams", { deletedOnly: true } as any, (draft: any) => {
      const teams = draft?.data || draft || [];
      if (Array.isArray(teams)) {
        const index = teams.findIndex((t: any) => t.id === restoredTeam.id);
        if (index !== -1) {
          teams.splice(index, 1);
        }
      }
    })
  );

  // 2. Add to active cache
  addTeamToCache(dispatch, restoredTeam);
};

/**
 * Manually moves a team from the active cache to the archive cache.
 */
export const archiveTeamInCache = (dispatch: AppDispatch, archivedTeam: any) => {
  // 1. Remove from active cache
  removeTeamFromCache(dispatch, archivedTeam.id);

  // 2. Add to archive cache
  dispatch(
    teamsApi.util.updateQueryData("getTeams", { deletedOnly: true } as any, (draft: any) => {
      const teams = draft?.data || draft || [];
      const exists = Array.isArray(teams) ? teams.some((t: any) => t.id === archivedTeam.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(archivedTeam);
        } else if (draft?.data) {
          draft.data.unshift(archivedTeam);
        }
      }
    })
  );
};
