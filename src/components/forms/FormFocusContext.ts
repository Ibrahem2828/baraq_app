import React from "react";

/** Optional integration for forms hosted in a keyboard-aware scroll view. */
export const FormFocusContext = React.createContext<(target: number) => void>(() => undefined);
