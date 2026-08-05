import { I18nManager, TextStyle, ViewStyle } from "react-native";

export const isRTL = I18nManager.isRTL;

export const getTextAlign = (
  align: "auto" | "center" | "left" | "right" = "auto",
): NonNullable<TextStyle["textAlign"]> => {
  if (align !== "auto") {
    return align;
  }

  return isRTL ? "right" : "left";
};

export const getWritingDirection = (): NonNullable<TextStyle["writingDirection"]> =>
  isRTL ? "rtl" : "ltr";

export const getDirectionalRow = (): NonNullable<ViewStyle["flexDirection"]> =>
  isRTL ? "row-reverse" : "row";

export const getDirectionalJustify = (reverse = false): NonNullable<ViewStyle["justifyContent"]> =>
  reverse ? (isRTL ? "flex-start" : "flex-end") : isRTL ? "flex-end" : "flex-start";

export const getLogicalEdge = (start: number, end: number) =>
  isRTL
    ? {
        paddingRight: start,
        paddingLeft: end,
      }
    : {
        paddingLeft: start,
        paddingRight: end,
      };

export const getDirectionalBorderRadius = (start: number, end: number) =>
  isRTL
    ? {
        borderTopRightRadius: start,
        borderBottomRightRadius: start,
        borderTopLeftRadius: end,
        borderBottomLeftRadius: end,
      }
    : {
        borderTopLeftRadius: start,
        borderBottomLeftRadius: start,
        borderTopRightRadius: end,
        borderBottomRightRadius: end,
      };

// RTL direction is determined by the device locale; runtime toggling belongs to a future i18n layer.
