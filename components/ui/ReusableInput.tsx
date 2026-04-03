/* eslint-disable @typescript-eslint/no-explicit-any */
import Image, { StaticImageData } from "next/image";
import {
  UseFormRegister,
  FieldError,
  FieldErrorsImpl,
  Merge,
  FieldValues,
  Path,
} from "react-hook-form";

interface ReusableInputProps<TFieldValues extends FieldValues = FieldValues> {
  label?: string;
  placeholder?: string;
  register: UseFormRegister<TFieldValues>;
  name: Path<TFieldValues>;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>>;
  leftIcon?: any;
  rightIcon?: any;
  className?: string;
  inputClassName?: string;
  type?: string;
  validation?: any;
}

const ReusableInput = <TFieldValues extends FieldValues = FieldValues>({
  label,
  placeholder = "",
  register,
  name,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = "",
  inputClassName = "",
  type = "text",
  validation,
}: ReusableInputProps<TFieldValues>) => {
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
          type={type}
          {...register(name, validation)}
          placeholder={placeholder}
          className={`h-12 px-3 rounded-lg border  text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500  ${/\bw-/.test(inputClassName) ? "" : "w-full"
            } ${LeftIcon ? "pl-10" : ""} ${RightIcon ? "pr-10" : ""
            } ${inputClassName} ${error ? "border-red-500" : "border-gray-200"}`}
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
      {error && (
        <span className="text-xs text-red-500">{String(error.message)}</span>
      )}
    </div>
  );
};

export default ReusableInput;
