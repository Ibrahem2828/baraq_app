import React from "react";

import { ChipGroup } from "../../../../components/forms";
import { AppChip } from "../../../../components/ui";

export const chipSize = { minHeight: 48, justifyContent: "center" } as const;

type Option<T extends string | number> = { value: T; label: string };

type Props<T extends string | number> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** A radio-style chip row: exactly one option is selected. */
export const SingleChoiceChips = <T extends string | number>({ onChange, options, value }: Props<T>) => (
  <ChipGroup>
    {options.map((item) => (
      <AppChip
        key={String(item.value) || "any"}
        accessibilityRole="radio"
        accessibilityState={{ selected: value === item.value }}
        label={item.label}
        onPress={() => onChange(item.value)}
        selected={value === item.value}
        style={chipSize}
      />
    ))}
  </ChipGroup>
);
