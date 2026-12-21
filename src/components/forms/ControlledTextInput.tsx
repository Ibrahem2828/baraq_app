import React from "react";
import { Controller, type Control, type FieldErrors, type FieldValues, type Path } from "react-hook-form";

import { AppTextInput } from "./AppTextInput";

type Props<T extends FieldValues> = {
  control: Control<T>;
  errors: FieldErrors<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
  keyboardType?: "default" | "number-pad";
};

/** A react-hook-form text field wired to AppTextInput, with its validation message. */
export const ControlledTextInput = <T extends FieldValues>({
  control,
  errors,
  keyboardType,
  label,
  multiline,
  name,
  placeholder,
  required,
}: Props<T>) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { onBlur, onChange, value } }) => (
      <AppTextInput
        error={errors[name]?.message as string | undefined}
        keyboardType={keyboardType}
        label={label}
        multiline={multiline}
        onBlur={onBlur}
        onChangeText={onChange}
        placeholder={placeholder}
        required={required}
        value={String(value ?? "")}
      />
    )}
  />
);
