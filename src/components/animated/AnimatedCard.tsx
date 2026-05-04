import React from "react";

import { AppCard } from "../ui";
import { FadeInView } from "./FadeInView";

type AnimatedCardProps = React.ComponentProps<typeof AppCard> & {
  delay?: number;
};

export const AnimatedCard = ({ delay = 0, ...props }: AnimatedCardProps) => (
  <FadeInView delay={delay} fromScale={0.985} fromY={10}>
    <AppCard {...props} />
  </FadeInView>
);
