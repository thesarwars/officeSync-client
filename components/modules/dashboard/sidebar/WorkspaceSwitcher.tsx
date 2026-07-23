"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
} from "@floating-ui/react";
import {
  Check,
  ChevronsUpDown,
  Loader2,
  Plus,
  Settings,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import CreateNewWorkspaceModal from "./CreateNewWorkspaceModal";
import MemberModal from "@/components/modules/dashboard/settings/Members/MemberModal";
import { useGetMyWorkspacesQuery, type Workspace } from "@/lib/api/workspacesApi";
import { useActiveWorkspace } from "@/hooks/useActiveWorkspace";
import { useSwitchWorkspace } from "@/hooks/useSwitchWorkspace";

interface WorkspaceSwitcherProps {
  isCollapsed: boolean;
}

const Avatar = ({ name, size }: { name: string; size: "sm" | "lg" }) => (
  <span
    className={`flex items-center justify-center rounded-lg bg-blue-600 text-white font-semibold shrink-0 ${
      size === "lg" ? "w-11 h-11 text-lg" : "w-9 h-9 text-sm"
    }`}
  >
    {(name || "?").charAt(0).toUpperCase()}
  </span>
);

const roleLabel = (role: string) => role.charAt(0).toUpperCase() + role.slice(1);

const WorkspaceSwitcher = ({ isCollapsed }: WorkspaceSwitcherProps) => {
  const { data: workspaces = [], isLoading } = useGetMyWorkspacesQuery();
  const { activeWorkspaceId } = useActiveWorkspace();
  const { switchTo } = useSwitchWorkspace();

  const [open, setOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);

  const current =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "top-start",
    middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });
  const { setReference, setFloating } = refs;

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "menu" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const runSwitch = async (id: string) => {
    if (switchingId) return;
    setSwitchingId(id);
    try {
      await switchTo(id);
    } catch (err) {
      const message =
        (err as { data?: { message?: string } })?.data?.message ??
        "Could not switch workspace. Please try again.";
      toast.error(message);
    } finally {
      setSwitchingId(null);
    }
  };

  const handleSelect = async (id: string) => {
    setOpen(false);
    if (id === activeWorkspaceId) return;
    await runSwitch(id);
  };

  const handleOpenCreate = () => {
    setOpen(false);
    setIsCreateOpen(true);
  };

  // Creating a workspace routes the user into it.
  const handleCreated = async (workspace: Workspace) => {
    await runSwitch(workspace.id);
  };

  // Nothing to show until the first workspace list resolves.
  if (!current) {
    return (
      <div className="shrink-0 border-t border-gray-200 px-3 py-3">
        <div className="w-full flex items-center gap-2.5 px-2 py-1.5">
          <span className="w-9 h-9 rounded-lg bg-gray-100 animate-pulse shrink-0" />
          {!isCollapsed && (
            <span className="h-4 flex-1 rounded bg-gray-100 animate-pulse" />
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="shrink-0 border-t border-gray-200 px-3 py-3">
        {isCollapsed ? (
          <button
            ref={setReference}
            {...getReferenceProps()}
            type="button"
            title={current.name}
            aria-label="Switch workspace"
            className="w-full flex items-center justify-center cursor-pointer"
          >
            <Avatar name={current.name} size="lg" />
          </button>
        ) : (
          <button
            ref={setReference}
            {...getReferenceProps()}
            type="button"
            className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors text-left cursor-pointer"
          >
            <Avatar name={current.name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {current.name}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {roleLabel(current.role)}
              </p>
            </div>
            <ChevronsUpDown className="w-4 h-4 text-gray-400 shrink-0" />
          </button>
        )}
      </div>

      {open && (
        <FloatingPortal>
          <div
            ref={setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="z-120"
          >
            <div className="w-64 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Current workspace */}
              <div className="p-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={current.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {current.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {roleLabel(current.role)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/settings/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Setting
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setIsInviteOpen(true);
                    }}
                    className="flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    Invite
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* Workspace list */}
              <div className="p-1.5 max-h-52 overflow-y-auto">
                {isLoading && workspaces.length === 0 && (
                  <p className="px-2.5 py-2 text-sm text-gray-400">Loading…</p>
                )}
                {workspaces.map((workspace) => {
                  const isActive = workspace.id === activeWorkspaceId;
                  const isSwitching = switchingId === workspace.id;
                  return (
                    <button
                      key={workspace.id}
                      type="button"
                      disabled={!!switchingId}
                      onClick={() => handleSelect(workspace.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-sm transition-colors disabled:opacity-60 ${
                        isActive
                          ? "text-gray-900 font-medium bg-gray-50"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex flex-col min-w-0 text-left">
                        <span className="truncate">{workspace.name}</span>
                        <span className="text-xs font-normal text-gray-400">
                          {roleLabel(workspace.role)}
                        </span>
                      </div>
                      {isSwitching ? (
                        <Loader2 className="w-4 h-4 text-blue-600 shrink-0 animate-spin" />
                      ) : (
                        isActive && (
                          <Check className="w-4 h-4 text-blue-600 shrink-0" />
                        )
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-gray-100" />

              {/* Add new workspace */}
              <button
                type="button"
                onClick={handleOpenCreate}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add New Workspace
              </button>
            </div>
          </div>
        </FloatingPortal>
      )}

      <CreateNewWorkspaceModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      {/* Portaled to body so it escapes the sidebar's `transform` containing
          block and centers against the viewport, not the sidebar. */}
      {typeof document !== "undefined" &&
        createPortal(
          <MemberModal
            isOpen={isInviteOpen}
            onClose={() => setIsInviteOpen(false)}
          />,
          document.body,
        )}
    </>
  );
};

export default WorkspaceSwitcher;
