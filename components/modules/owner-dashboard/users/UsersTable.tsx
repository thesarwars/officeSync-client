"use client";

import React from "react";
import { OwnerUser } from "../types";
import { formatDate } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

interface UsersTableProps {
  users: OwnerUser[];
}

const GRID = "grid grid-cols-[2fr_1.3fr_1.1fr_0.9fr_1fr] gap-4";

const StatusPill = ({ status }: { status: OwnerUser["status"] }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
      status === "paid"
        ? "bg-green-50 text-green-600"
        : "bg-amber-50 text-amber-600"
    }`}
  >
    <span
      className={`w-1.5 h-1.5 rounded-full ${
        status === "paid" ? "bg-green-500" : "bg-amber-500"
      }`}
    />
    {status}
  </span>
);

const Avatar = ({ name }: { name: string }) => (
  <span className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 text-white text-sm font-semibold shrink-0">
    {name.charAt(0).toUpperCase()}
  </span>
);

const UsersTable = ({ users }: UsersTableProps) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[820px]">
        {/* Header */}
        <div
          className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950`}
        >
          <span>User</span>
          <span>Workspace</span>
          <span>Plan</span>
          <span>Status</span>
          <span>Joined</span>
        </div>

        {/* Body */}
        <div>
          {users.length === 0 ? (
            <div className="h-60 flex items-center justify-center">
              <p className="text-sm text-gray-500">No users found</p>
            </div>
          ) : (
            users.map((user) => (
              <div
                key={user.id}
                className={`${GRID} min-h-[64px] px-4 py-3 border-b border-gray-100 items-center hover:bg-gray-50 transition-colors`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={user.name} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <span
                  className="text-sm text-gray-600 truncate"
                  title={user.workspace}
                >
                  {user.workspace}
                </span>
                <span className="text-sm text-gray-600 truncate">
                  {user.planName}
                </span>
                <span>
                  <StatusPill status={user.status} />
                </span>
                <span className="text-sm text-gray-600">
                  {formatDate(user.joinedAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersTable;
