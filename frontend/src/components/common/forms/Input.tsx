import { useId, type InputHTMLAttributes, type Ref } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  ref?: Ref<HTMLInputElement>;
  error?: string;
  labelClassName?: string;
};

const baseInputClassName =
  "w-full rounded-lg border border-[#c2c9d2] bg-white text-sm outline-none focus:border-[#2f80ed] focus:ring-2 focus:ring-[#2f80ed]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

function Input({
  label = "",
  error,
  className = "",
  labelClassName,
  id,
  type = "text",
  placeholder,
  ...inputProps
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputClassName = [
    baseInputClassName,
    type === "file"
      ? "file:mr-3 file:rounded-md file:border-0 file:bg-[#2f80ed] file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white"
      : "transition placeholder:text-[#9ca3af] mt-1.5",
    className,
  ]
    .filter((el) => Boolean(el))
    .join(" ");

  return (
    <label
      className={`block text-sm mt-full font-medium text-[#1f2937] dark:text-slate-200 mt-3 ${labelClassName}`}
      htmlFor={inputId}
    >
      {label}
      <input
        {...inputProps}
        aria-describedby={error ? `${inputId}-error` : undefined}
        aria-invalid={error ? true : undefined}
        className={inputClassName}
        id={inputId}
        type={type}
        placeholder={placeholder}
      />
      {error && (
        <span
          className="mt-1 block text-sm font-normal text-red-600 dark:text-red-400"
          id={`${inputId}-error`}
          role="alert"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export default Input;
