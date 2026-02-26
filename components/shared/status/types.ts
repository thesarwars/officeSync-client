export interface Status {
  id: string | number;
  name: string;
  color?: string;
  icon?: string;
  order: number;
}

export interface IconOption {
  value: string;
  component: React.ComponentType;
  label: string;
  color?: string;
}
