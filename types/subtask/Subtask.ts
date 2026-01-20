import { Task } from "../tasks/Tasks";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Subtask {
  id: string;
  taskIdentifier: string;
  name: string;
  shortSummary: string ;
  description: string;
  priority: string;
  budget: number;
  startDate: string;
  endDate: string;
  project: {
    id: string;
    name: string;
    identifier: string;
    icon: string;
  };
  parentTaskIdentifier: string;
  status: {
    id: string;
    name: string;
    color: string;
    order: number;
  };
  team: {
    id: string;
    name: string;
    identifier: string;
    icon: string;
  };
  labels?: Array<{
    id: string;
    name: string;
    color: string;
    icon: string;
  }>;
  assignees: Array<{
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    role: string;
  }>;
  createdBy: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    role: string;
  };
}

export interface TaskHeaderProps {
  onNewSubtask: () => void;
  onUpdateTask: (data: { summary: string; files: FileList | null }) => void;
}

export interface SubtaskSectionProps {
  isOpen: boolean;
  onToggle: () => void;
  onNewSubtask: () => void;
  subtasks: Subtask[];
}

export interface CreateSubtaskFormProps {
  onSubmit: (data: any) => Promise<void>;
  onClose: () => void;
  isCreating: boolean;
  task:Task
}

export interface SubtaskListProps {
  subtasks: Subtask[];
}

export interface SubtaskItemProps {
  task: Subtask;
}

export interface DropdownOption {
  label: string;
  value: any;
  icon?: React.ReactNode;
  color?: string;
}

export interface ReusableDropdownProps {
  trigger: React.ReactNode;
  options: DropdownOption[];
  onSelect: (value: any) => void;
  className?: string;
  dropdownClassName?: string;
}
