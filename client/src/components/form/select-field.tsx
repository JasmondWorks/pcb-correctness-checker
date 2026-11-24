import * as React from "react";
import { Field } from "./field";
import { Select, type SelectOption } from "@/components/ui/select";

export type SelectFieldProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "children"
> & {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
  className?: string;
  triggerClassName?: string;
};

export const SelectField = React.forwardRef<
  HTMLSelectElement,
  SelectFieldProps
>(
  (
    {
      label,
      options,
      placeholder,
      hint,
      error,
      id,
      className,
      triggerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;
    return (
      <Field
        id={selectId}
        label={label}
        hint={hint}
        error={error}
        className={className}
      >
        <Select
          id={selectId}
          ref={ref}
          options={options}
          placeholder={placeholder}
          className={triggerClassName}
          aria-invalid={!!error}
          aria-describedby={
            error
              ? `${selectId}-error`
              : hint
                ? `${selectId}-hint`
                : undefined
          }
          {...props}
        />
      </Field>
    );
  },
);
SelectField.displayName = "SelectField";
