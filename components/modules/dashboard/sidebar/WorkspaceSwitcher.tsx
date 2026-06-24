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
  Plus,
  Settings,
  UserPlus,
} from "lucide-react";
import CreateNewWorkspaceModal from "./CreateNewWorkspaceModal";
import MemberModal from "@/components/modules/dashboard/settings/Members/MemberModal";

interface Workspace {
  id: string;
  name: string;
  plan: string;
  members: number;
}

// Mock data — real API wiring comes later.
const INITIAL_WORKSPACES: Workspace[] = [
  { id: "1", name: "A Workspace", plan: "Free Plan", members: 1 },
  { id: "2", name: "2nd Workspace", plan: "Pro Plan", members: 8 },
];

interface WorkspaceSwitcherProps {
  isCollapsed: boolean;
}

const Avatar = ({ name, size }: { name: string; size: "sm" | "lg" }) => (
  <span
    className={`flex items-center justify-center rounded-lg bg-blue-600 text-white font-semibold shrink-0 ${
      size === "lg" ? "w-11 h-11 text-lg" : "w-9 h-9 text-sm"
    }`}
  >
    {name.charAt(0).toUpperCase()}
  </span>
);

const WorkspaceSwitcher = ({ isCollapsed }: WorkspaceSwitcherProps) => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(INITIAL_WORKSPACES);
  const [currentId, setCurrentId] = useState(INITIAL_WORKSPACES[0].id);
  const [open, setOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const current =
    workspaces.find((w) => w.id === currentId) ?? workspaces[0];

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

  const memberLabel = (count: number) =>
    `${count} ${count === 1 ? "Member" : "Members"}`;

  const handleSelect = (id: string) => {
    setCurrentId(id);
    setOpen(false);
  };

  const handleOpenCreate = () => {
    setOpen(false);
    setIsCreateOpen(true);
  };

  const handleCreated = (name: string) => {
    const newWorkspace: Workspace = {
      id: `ws-${name}-${workspaces.length + 1}`,
      name,
      plan: "Free Plan",
      members: 1,
    };
    setWorkspaces((prev) => [...prev, newWorkspace]);
    setCurrentId(newWorkspace.id);
  };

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
                {current.plan} • {memberLabel(current.members)}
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
                      {current.plan} • {memberLabel(current.members)}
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
                {workspaces.map((workspace) => {
                  const isActive = workspace.id === currentId;
                  return (
                    <button
                      key={workspace.id}
                      type="button"
                      onClick={() => handleSelect(workspace.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-sm transition-colors ${
                        isActive
                          ? "text-gray-900 font-medium bg-gray-50"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className="truncate">{workspace.name}</span>
                      {isActive && (
                        <Check className="w-4 h-4 text-blue-600 shrink-0" />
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
