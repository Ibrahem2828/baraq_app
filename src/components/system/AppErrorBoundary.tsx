import { ui } from "../../config/language";
import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { reportError } from "../../services/observability";
import { appThemes } from "../../theme/themes";
import { AppButton, AppText } from "../ui";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  retryCount: number;
};

export class AppErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, retryCount: 0 };

  public static getDerivedStateFromError(): Pick<State, "hasError"> {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    reportError({
      name: "root_error_boundary",
      error,
      attributes: {
        componentStackLength: info.componentStack?.length ?? 0,
        retryCount: this.state.retryCount,
      },
    });
  }

  private retry = (): void => {
    this.setState((current) => ({ hasError: false, retryCount: current.retryCount + 1 }));
  };

  public render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <View accessibilityLiveRegion="assertive" style={styles.container}>
        <View style={styles.card}>
          <AppText align="center" variant="h2" weight="bold">{ui("تعذر فتح التطبيق")}</AppText>
          <AppText align="center" color="text.secondary" variant="body">{ui("حدث خطأ غير متوقع. لم تُعرض أي تفاصيل تقنية أو بيانات خاصة.")}</AppText>
          <AppButton
            accessibilityLabel={ui("إعادة محاولة فتح التطبيق")}
            fullWidth
            onPress={this.retry}
            title={ui("إعادة المحاولة")}
          />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    // Rendered outside the theme provider, so it reads the light palette directly.
    backgroundColor: appThemes.light.colors.surface.background,
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    alignSelf: "stretch",
    gap: 16,
    maxWidth: 480,
  },
});
