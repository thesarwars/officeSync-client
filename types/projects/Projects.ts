/* eslint-disable @typescript-eslint/no-explicit-any */
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { StaticImageData } from "next/image";
export interface FormData {
  projectName: string;
  status: string;
  team: string;
  leads?: string;
  assignees: string;
  startDate: string;
  endDate: string;
  priority: string;
  labelIds?: string[];
  budget?: number;
  description?: string;
}

export interface ReusableInputProps {
  label?: string;
  placeholder?: string;
  register: UseFormRegister<FormData>;
  name: keyof FormData;
  error?: FieldErrors<FormData>[keyof FormData];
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
}

export interface ReusableSelectProps {
  label?: string;
  options?: SelectOption[];
  register: UseFormRegister<FormData>;
  name: keyof FormData;
  error?: FieldErrors<FormData>[keyof FormData];
  leftIcon?: React.ComponentType<{ className?: string }> | StaticImageData;
  rightIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
  selectClassName?: string;
  placeholder?: string;
  [key: string]: any;
}
export interface ProjectMember {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  email: string;
  role?: string;
  assignedProjectsCount?: number;
  assignedTasksCount?: number;
}

export interface ProjectStatus {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Team{
  id: string;
  name: string;
  identifier: string;
  icon?: string;
}

export interface CreatedBy {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  email: string;
  role: string;
}

export interface ProjectLabel {
  id: string;
  name: string;
  icon: string | any;
  color: string;
}

export interface ActiveLabel extends ProjectLabel {
  activeFrom: string;
}

export interface ProjectUpdateType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  updateType: ProjectUpdateType;
  author: CreatedBy;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  identifier: string;
  name: string;
  shortSummary?: string;
  description?: string;
  icon: string | null;
  priority: string;
  budget?: number;
  status: ProjectStatus;
  lead?: ProjectMember;
  assignees?: ProjectMember[];
  startDate: string;
  endDate?: string;
  createdAt: string;
  team?: Team;
  createdBy?: CreatedBy;
  labels?: ProjectLabel[];
  activeLabels?: ActiveLabel[];
  latestUpdate?: ProjectUpdate;
  taskCount?: number;
  isDeleted: boolean;
  deletedAt?: string | null;
}

export interface GroupedProject {
  status: string;
  statusId: string;
  statusColor: string;
  projects: any[]; // Using any here to allow flexible mapping if needed, or specific TableProject type
}
