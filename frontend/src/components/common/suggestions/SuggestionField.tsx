import Input from "../forms/Input";
import ErrorMessage from "../forms/ErrorMessage";
import Suggestions from "./Suggestions";
import useSuggestions from "../../../hooks/useSuggestions";
import type { UseFormRegisterReturn } from "react-hook-form";

type SuggestionFieldProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "onBlur"
> & {
  label: string;
  type: "city" | "street" | "";
  error?: string;
  placeholder: string;
  registration: UseFormRegisterReturn;
  onSuggestionSelect: (suggestion: string) => void;
  inputClassName?: string;
};

function SuggestionField({
  label,
  type,
  registration,
  error,
  onSuggestionSelect,
  placeholder,
  inputClassName = "",
  ...rest
}: SuggestionFieldProps) {
  const {
    fieldRef,
    suggestions,
    error: suggestionsError,
    search,
    close,
  } = useSuggestions(type);

  return (
    <div {...rest} ref={fieldRef}>
      <Input
        {...registration}
        className={`mt-1.5 h-10 rounded-lg px-3 ${inputClassName}`}
        label={label}
        error={error}
        placeholder={placeholder}
        onChange={(e) => {
          registration.onChange(e);
          search(e.target.value);
        }}
      />

      <ErrorMessage txt={suggestionsError} />

      {suggestions.length == 0 ? (
        ""
      ) : (
        <div className="absolute w-full z-20">
          <Suggestions
            suggestions={suggestions}
            onSuggestionClick={(suggestion) => {
              onSuggestionSelect(suggestion);
              close();
            }}
          />
        </div>
      )}
    </div>
  );
}

export default SuggestionField;
