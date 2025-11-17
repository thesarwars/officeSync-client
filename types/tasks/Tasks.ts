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
  label: string;
  budget: string;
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
