import { ui } from "../../config/language";
import React, { useState } from "react";
import { Pressable } from "react-native";

import { AppIcon } from "../ui";
import { AppTextInput } from "./AppTextInput";

type AppPasswordInputProps = Omit<
  React.ComponentProps<typeof AppTextInput>,
  "rightElement" | "secureTextEntry"
>;

export const AppPasswordInput = (props: AppPasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <AppTextInput
      {...props}
      inputDirection="ltr"
      rightElement={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? ui("إخفاء كلمة المرور") : ui("إظهار كلمة المرور")}
          hitSlop={8}
          onPress={() => setIsVisible((current) => !current)}
          style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" }}
        >
          <AppIcon
            color="text.secondary"
            name={isVisible ? "eye-off-outline" : "eye-outline"}
            size={20}
          />
        </Pressable>
      }
      secureTextEntry={!isVisible}
    />
  );
};
