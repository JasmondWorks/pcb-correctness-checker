import * as React from "react";
import { Field } from "./field";
import { Input } from "@/components/ui/input";

export type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  inputClassName?: string;
};

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, hint, error, id, className, inputClassName, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <Field
        id={inputId}
        label={label}
        hint={hint}
        error={error}
        className={className}
      >
        <Input
          id={inputId}
          ref={ref}
          className={inputClassName}
          aria-invalid={!!error}
          aria-describedby={
            error
              ? `${inputId}-error`
              : hint
                ? `${inputId}-hint`
                : undefined
          }
          {...props}
        />
      </Field>
    );
  },
);
InputField.displayName = "InputField";
