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
  label?: string;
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
}

export interface ProjectStatus {
  id: string;
  name: string;
  color: string;
  order: number;
}

export interface Project {
  id: string;
  name: string;
  icon: string | null;
  priority: string;
  status: ProjectStatus;
  lead: ProjectMember;
  assignees: ProjectMember[];
  startDate: string;
  endDate: string;
  createdAt: string;
  team?: { name: string } | string | null;
}

export interface GroupedProject {
  status: string;
  statusId: string;
  statusColor: string;
  projects: any[]; // Using any here to allow flexible mapping if needed, or specific TableProject type
}
