/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Subtask {
  id: number;
  title: string;
  status: string;
  label: string;
  projectIcon: any;
  projectName: string;
  endDate: string;
  createdAt: string;
  assignee: any;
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
  onSubmit: (data: any) => void;
  onClose: () => void;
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
