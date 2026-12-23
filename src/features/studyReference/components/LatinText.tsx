import React from "react";
import type { TextProps } from "react-native";

import { AppText } from "../../../components/ui";

type Props = React.ComponentProps<typeof AppText> & TextProps;

/** English/Latin medical names stay left-to-right and left-aligned even inside an Arabic layout. */
export const LatinText = ({ style, ...rest }: Props) => (
  <AppText align="left" style={[{ writingDirection: "ltr" }, style]} {...rest} />
);
