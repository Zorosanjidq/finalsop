import { FieldError } from "react-hook-form";

type InputFieldProps = {
  label: string;
  type?: string;
  register: any;
  name: string;
  defaultValue?: string;
  error?: FieldError;
  hidden?: boolean;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

const InputField = ({
  label,
  type = "text",
  register,
  name,
  defaultValue,
  error,
  hidden,
  inputProps,
}: InputFieldProps) => {
  return (
    <div className={hidden ? "hidden" : "flex flex-col gap-2 w-full md:w-full"}>
      <label className="text-sm font-medium text-gray-800">
        {label}
        {inputProps?.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type={type}
        {...register(name)}
        className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white placeholder:text-gray-500 focus:border-gray-800 focus:ring-1 focus:ring-gray-800 transition-all duration-200 text-base"
        {...inputProps}
        defaultValue={defaultValue}
      />
      {error?.message && (
        <p className="text-xs text-red-500 font-medium">{error.message.toString()}</p>
      )}
    </div>
  );
};

export default InputField;
