/* eslint-disable @typescript-eslint/no-explicit-any */
import { AppDispatch } from "@/lib/store";
import { membersApi } from "../api/membersApi";

/**
 * Manually adds a new member to the RTK Query cache.
 */
export const addMemberToCache = (dispatch: AppDispatch, newMember: any) => {
  // Add to both undefined and { deletedOnly: false } caches
  [undefined, { deletedOnly: false }].forEach((args) => {
    dispatch(
      membersApi.util.updateQueryData("getMembers", args as any, (draft: any) => {
        const members = draft?.data || draft || [];
        const exists = Array.isArray(members) ? members.some((m: any) => m.id === newMember.id) : false;
        
        if (!exists) {
          if (Array.isArray(draft)) {
            draft.unshift(newMember);
          } else if (draft?.data) {
            draft.data.unshift(newMember);
          }
        }
      })
    );
  });
};

/**
 * Manually updates a member in the RTK Query cache.
 */
export const updateMemberInCache = (dispatch: AppDispatch, updatedMember: any) => {
  // Update in all variants of getMembers
  [undefined, { deletedOnly: false }, { deletedOnly: true }].forEach((args) => {
    dispatch(
      membersApi.util.updateQueryData("getMembers", args as any, (draft: any) => {
        const members = draft?.data || draft || [];
        if (Array.isArray(members)) {
          const index = members.findIndex((m: any) => m.id === updatedMember.id);
          if (index !== -1) {
            Object.assign(members[index], updatedMember);
          }
        }
      })
    );
  });

  // Also update single member cache if it exists
  dispatch(
    membersApi.util.updateQueryData("getMemberById", updatedMember.id, (draft: any) => {
      if (draft) {
        Object.assign(draft, updatedMember);
      }
    })
  );
};

/**
 * Manually removes a member from the active RTK Query cache.
 */
export const removeMemberFromCache = (dispatch: AppDispatch, memberId: string | number) => {
  [undefined, { deletedOnly: false }].forEach((args) => {
    dispatch(
      membersApi.util.updateQueryData("getMembers", args as any, (draft: any) => {
        const members = draft?.data || draft || [];
        if (Array.isArray(members)) {
          const index = members.findIndex((m: any) => m.id === memberId);
          if (index !== -1) {
            members.splice(index, 1);
          }
        }
      })
    );
  });
};

/**
 * Manually moves a member from the active cache to the archive cache.
 */
export const archiveMemberInCache = (dispatch: AppDispatch, archivedMember: any) => {
  // 1. Remove from active cache
  removeMemberFromCache(dispatch, archivedMember.id);

  // 2. Add to archive cache
  // Map back to API field names to ensure MemberComponent mapping works correctly
  const memberWithFlag = { 
    ...archivedMember, 
    isDeleted: true,
    displayName: archivedMember.displayName || archivedMember.name,
    createdAt: archivedMember.createdAt || (archivedMember.joined ? new Date().toISOString() : undefined) 
  };
  
  dispatch(
    membersApi.util.updateQueryData("getMembers", { deletedOnly: true } as any, (draft: any) => {
      const members = draft?.data || draft || [];
      const exists = Array.isArray(members) ? members.some((m: any) => m.id === archivedMember.id) : false;
      
      if (!exists) {
        if (Array.isArray(draft)) {
          draft.unshift(memberWithFlag);
        } else if (draft?.data) {
          draft.data.unshift(memberWithFlag);
        }
      }
    })
  );
};

/**
 * Manually moves a member from the archive cache back to the active cache.
 */
export const restoreMemberInCache = (dispatch: AppDispatch, restoredMember: any) => {
  // 1. Remove from archive cache
  dispatch(
    membersApi.util.updateQueryData("getMembers", { deletedOnly: true } as any, (draft: any) => {
      const members = draft?.data || draft || [];
      if (Array.isArray(members)) {
        const index = members.findIndex((m: any) => m.id === restoredMember.id);
        if (index !== -1) {
          members.splice(index, 1);
        }
      }
    })
  );

  // 2. Add back to active cache
  // Ensure API field names are preserved
  const memberWithFlag = { 
    ...restoredMember, 
    isDeleted: false,
    displayName: restoredMember.displayName || restoredMember.name,
    createdAt: restoredMember.createdAt || (restoredMember.joined ? new Date().toISOString() : undefined)
  };
  addMemberToCache(dispatch, memberWithFlag);
};
