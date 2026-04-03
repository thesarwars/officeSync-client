/* eslint-disable @typescript-eslint/no-explicit-any */
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { StaticImageData } from "next/image";

export interface TaskFormData {
  taskName: string;
  status: string;
  team: string;
  assignees: string;
  project: string;
  startDate: string;
  endDate: string;
  priority: string;
  labelIds: string[];
  budget: number | string;
  documentUrl: string;
  file?: FileList;
}

export interface TaskSelectProps {
  label?: string;
  options?: SelectOption[];
  register: UseFormRegister<TaskFormData>;
  name: keyof TaskFormData;
  error?: FieldErrors<TaskFormData>[keyof TaskFormData];
  leftIcon?: React.ComponentType<{ className?: string }> | StaticImageData;
  rightIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
  selectClassName?: string;
  placeholder?: string;
  isCustomDropdown?: boolean;
  [key: string]: any;
}

export interface TaskInputProps {
  label?: string;
  placeholder?: string;
  register: UseFormRegister<TaskFormData>;
  name: keyof TaskFormData;
  error?: FieldErrors<TaskFormData>[keyof TaskFormData];
  leftIcon?: React.ComponentType<{ className?: string }> | StaticImageData;
  rightIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
  inputClassName?: string;
  type?: string;
  [key: string]: any;
}

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
}
export interface TaskUser {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
}

export interface TaskTeam {
  id: string;
  name: string;
  identifier: string;
  icon: string;
}

export interface TaskProject {
  id: string;
  name: string;
  identifier: string;
  icon: string;
}

export interface TaskStatus {
  id: string;
  name: string;
  color: string;
  order: number;
  tenantId?: string;
  isDefault?: boolean;
}

export interface ParentTask {
  id: string;
  name: string;
  taskIdentifier: string;
  priority: string;
  status: TaskStatus;
  subTaskCount: number;
}

export interface Task {
  id: string;
  taskIdentifier: string;
  name: string;
  parentTask?: ParentTask;
  shortSummary?: string;
  description?: string;
  priority: string;
  budget?: number | null;
  startDate: string;
  endDate?: string;
  project: TaskProject;
  parentTaskIdentifier?: string | null;
  status?: TaskStatus;
  team?: TaskTeam;
  assignees?: TaskUser[];
  createdBy?: TaskUser;
  activeLabels?: {
    id: string;
    name: string;
    icon?: string;
    color: string;
    activeFrom: string;
  }[];
  subTaskCount?: number;
  isDeleted: boolean;
  deletedAt?: string | null;
}
