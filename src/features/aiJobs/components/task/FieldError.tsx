import React from "react";

import { AppText } from "../../../../components/ui";

export const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <AppText accessibilityRole="alert" color="semantic.error" variant="caption">
      {message}
    </AppText>
  ) : null;
