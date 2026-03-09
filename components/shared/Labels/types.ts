export interface Label {
  id: string;
  name: string;
  icon: string | null;
  color: string;
  createdAt: string;
  usage?: string;
  lastApplied?: string;
}

export interface LabelFormState {
  labelName: string;
  selectedIcon: string;
  selectedColor: string;
  showColorDropdown: boolean;
  showIconModal: boolean;
}
