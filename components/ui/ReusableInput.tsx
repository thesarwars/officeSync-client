/* eslint-disable @typescript-eslint/no-explicit-any */
import { ReusableInputProps } from "@/types/projects/Projects";
import Image, { StaticImageData } from "next/image";

const ReusableInput: React.FC<ReusableInputProps> = ({
  label,
  placeholder,
  register,
  name,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = "",
  inputClassName = "",
  type = "text",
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
        <input
          {...register(name)}
          type={type}
          placeholder={placeholder}
          className={`w-[360px] h-12 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-blue-500 ${
            LeftIcon ? "pl-10" : ""
          } ${RightIcon ? "pr-10" : ""} ${inputClassName}`}
          {...props}
        />
        {RightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isImageIcon(RightIcon) ? (
              <Image
                src={RightIcon}
                alt="icon"
                width={20}
                height={20}
                className="w-5 h-5"
              />
            ) : typeof RightIcon === "function" ? (
              <RightIcon className="w-4 h-4 text-gray-500" />
            ) : null}
          </div>
        )}
      </div>
      {error && <span className="text-xs text-red-500">{error.message}</span>}
    </div>
  );
};
export default ReusableInput;
