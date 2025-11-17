/* eslint-disable @typescript-eslint/no-explicit-any */
import { ReusableSelectProps } from "@/types/projects/Projects";
import Image, { StaticImageData } from "next/image";
import { IoCaretDownOutline } from "react-icons/io5";

const ReusableSelect: React.FC<ReusableSelectProps> = ({
  label,
  options = [],
  register,
  name,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = "",
  selectClassName = "",
  placeholder = "Select",
  ...props
}) => {
  const isImageIcon = (icon: any): icon is StaticImageData => {
    return icon && typeof icon === "object" && "src" in icon;
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <p className="text-sm text-gray-950">{label}</p>}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
            {isImageIcon(LeftIcon) ? (
              <Image
                src={LeftIcon}
                alt="icon"
                width={20}
                height={20}
                className="w-5 h-5"
              />
            ) : typeof LeftIcon === "function" ? (
              <LeftIcon className="w-4 h-4 text-gray-500" />
            ) : null}
          </div>
        )}
        <select
          {...register(name)}
          className={`w-[360px] h-12 px-3 rounded-lg border border-gray-200 text-sm appearance-none focus:outline-none focus:border-blue-500 ${
            LeftIcon ? "pl-10" : ""
          } pr-10 ${selectClassName}`}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option, index) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {RightIcon ? (
            isImageIcon(RightIcon) ? (
              <Image
                src={RightIcon}
                alt="icon"
                width={20}
                height={20}
                className="w-5 h-5"
              />
            ) : typeof RightIcon === "function" ? (
              <RightIcon className="w-4 h-4 text-gray-500" />
            ) : null
          ) : (
            <IoCaretDownOutline className="w-4 h-4 text-gray-500" />
          )}
        </div>
      </div>
      {error && <span className="text-xs text-red-500">{error.message}</span>}
    </div>
  );
};
export default ReusableSelect;
