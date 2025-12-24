/* eslint-disable @typescript-eslint/no-explicit-any */
import { IconsLibrary } from "./IconsLibraryList";

export const LIBRARY_ICONS = Object.entries(IconsLibrary).map(([name, component]) => ({
  name,
  component,
}));

export const getLibraryIcon = (name: string) => {
  return (IconsLibrary as any)[name] || null;
};
