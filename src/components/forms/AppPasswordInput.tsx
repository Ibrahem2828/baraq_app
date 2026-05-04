import React, { useState } from "react";
import { Pressable } from "react-native";

import { AppText } from "../ui";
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
      rightElement={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          onPress={() => setIsVisible((current) => !current)}
        >
          <AppText color="brand.primary" variant="label" weight="medium">
            {isVisible ? "إخفاء" : "إظهار"}
          </AppText>
        </Pressable>
      }
      secureTextEntry={!isVisible}
    />
  );
};
