import React from "react";

/** Optional integration for forms hosted in a keyboard-aware scroll view. */
export type MeasureField = (callback: (x: number, y: number, width: number, height: number) => void) => void;
export const FormFocusContext = React.createContext<(measure: MeasureField) => void>(() => undefined);
