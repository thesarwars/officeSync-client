import React from "react";
import { IoBriefcaseOutline } from "react-icons/io5";

/**
 * The react-icons briefcase glyph carries more internal padding than the
 * custom dashboard SVGs, so it reads smaller at 24px. Rendering it a touch
 * larger keeps it visually in line with the other sidebar icons.
 */
const BackOfficeIcon = (
  props: React.SVGProps<SVGSVGElement> & { color?: string },
) => <IoBriefcaseOutline color={props.color} size={26} />;

export default BackOfficeIcon;
