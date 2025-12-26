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
