import React from "react";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { AppStackParamList } from "../../../navigation/types";
import { OnboardingScreen } from "./OnboardingScreen";

type Props = NativeStackScreenProps<AppStackParamList, "OnboardingPreview">;

export const OnboardingPreviewScreen = ({ navigation }: Props) => (
  <OnboardingScreen onComplete={() => navigation.goBack()} />
);