import { useLanguage } from "../store/language";
import { I18nManager, TextStyle, ViewStyle } from "react-native";

/**
 * Direction strategy (MOB-P02-002, finding F-02)
 *
 * The app forces native RTL (see App.tsx). Once native RTL is on, React Native already
 * mirrors `flexDirection: "row"`, flex alignment, `Start`/`End` paddings, margins and radii.
 * Reversing a row again on top of that puts the content back in left-to-right order, which is
 * how the app used to render Arabic labels, logos and icons at the left edge.
 *
 * So these helpers are *logical*: they return the same value whether or not the process is
 * running in RTL, and the native layer does the mirroring. Use them (or the `Start`/`End`
 * style props) instead of physical `left`/`right` values. Never combine them with a manual
 * "if RTL then reverse".
 */
/** Read the native direction at use time rather than freezing it at import. */
export const getIsRTL = () => I18nManager.isRTL;

/** Start-aligned text. "auto" follows the writing direction; "left"/"right" are physical and kept for the few LTR-only fields. */
export const getTextAlign = (
  align: "auto" | "center" | "left" | "right" = "auto",
): NonNullable<TextStyle["textAlign"]> => align;

export const getWritingDirection = (): NonNullable<TextStyle["writingDirection"]> =>
  useLanguage.getState().ready ? (useLanguage.getState().language === "ar" ? "rtl" : "ltr") : getIsRTL() ? "rtl" : "ltr";

/** A row whose first child sits at the start edge (right in RTL). Native layout mirrors it. */
export const getDirectionalRow = (): NonNullable<ViewStyle["flexDirection"]> => "row";

/** Main-axis alignment toward the start edge, or the end edge when `reverse` is true. */
export const getDirectionalJustify = (reverse = false): NonNullable<ViewStyle["justifyContent"]> =>
  reverse ? "flex-end" : "flex-start";

/** Cross-axis alignment toward the start edge, or the end edge when `reverse` is true. */
export const getDirectionalAlignSelf = (reverse = false): NonNullable<ViewStyle["alignSelf"]> =>
  reverse ? "flex-end" : "flex-start";

export const getLogicalEdge = (start: number, end: number) => ({
  paddingStart: start,
  paddingEnd: end,
});

export const getDirectionalBorderRadius = (start: number, end: number) => ({
  borderTopStartRadius: start,
  borderBottomStartRadius: start,
  borderTopEndRadius: end,
  borderBottomEndRadius: end,
});
