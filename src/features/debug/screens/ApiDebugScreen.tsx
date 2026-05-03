import React, { useState } from "react";
import { View } from "react-native";

import { AppPasswordInput, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { env } from "../../../config/env";
import { normalizeApiError, type NormalizedApiError } from "../../../services/api/errorNormalizer";
import {
  checkEducationStagesApi,
  healthCheckApi,
  type ApiHealthCheckResult,
} from "../../../services/api/healthApi";
import { spacing } from "../../../theme";
import { loginApi } from "../../auth/api/authApi";

type DebugStateStatus = "idle" | "loading" | "success" | "error";

type DebugResultState = {
  state: DebugStateStatus;
  message: string | null;
  status?: number;
  endpoint?: string;
  technicalMessage?: string;
};

const initialState: DebugResultState = {
  state: "idle",
  message: null,
};

const getStatusColor = (
  state: DebugStateStatus,
): "semantic.success" | "semantic.error" | "text.secondary" => {
  if (state === "success") {
    return "semantic.success";
  }

  if (state === "error") {
    return "semantic.error";
  }

  return "text.secondary";
};

const getTechnicalMessage = (error: unknown, normalizedError: NormalizedApiError): string | undefined => {
  if (!__DEV__) {
    return undefined;
  }

  if (normalizedError.code) {
    return normalizedError.code;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return undefined;
};

const renderResult = (result: DebugResultState) => {
  if (!result.message) {
    return null;
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText color={getStatusColor(result.state)} variant="body">
        {result.message}
      </AppText>
      {result.status ? (
        <AppText color="text.secondary" variant="caption">
          Status: {result.status}
        </AppText>
      ) : null}
      {result.endpoint ? (
        <AppText color="text.secondary" selectable variant="caption">
          Endpoint: {result.endpoint}
        </AppText>
      ) : null}
      {__DEV__ && result.technicalMessage ? (
        <AppText color="text.muted" variant="caption">
          Dev: {result.technicalMessage}
        </AppText>
      ) : null}
    </View>
  );
};

const getHealthSuccessState = (result: ApiHealthCheckResult): DebugResultState => ({
  state: "success",
  message: "تم الاتصال بالخادم بنجاح",
  status: result.status,
  endpoint: result.endpoint,
});

const getEducationSuccessState = (result: ApiHealthCheckResult): DebugResultState => {
  const stages = Array.isArray(result.data) ? result.data : null;

  return {
    state: "success",
    message:
      stages && stages.length === 0
        ? "الاتصال ناجح لكن لا توجد مراحل دراسية مضافة في الباك."
        : "تم الوصول إلى المراحل الدراسية بنجاح",
    status: result.status,
    endpoint: result.endpoint,
  };
};

export const ApiDebugScreen = () => {
  const [healthState, setHealthState] = useState<DebugResultState>(initialState);
  const [educationState, setEducationState] = useState<DebugResultState>(initialState);
  const [loginState, setLoginState] = useState<DebugResultState>(initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const runHealthCheck = async () => {
    setHealthState({ state: "loading", message: null });

    try {
      const result = await healthCheckApi();
      setHealthState(getHealthSuccessState(result));
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      setHealthState({
        state: "error",
        message: "تعذر الاتصال بالخادم. تحقق من رابط الخادم أو إعدادات Android HTTP.",
        status: normalizedError.status,
        technicalMessage: getTechnicalMessage(error, normalizedError),
      });
    }
  };

  const runEducationStagesCheck = async () => {
    setEducationState({ state: "loading", message: null });

    try {
      const result = await checkEducationStagesApi();
      setEducationState(getEducationSuccessState(result));
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      setEducationState({
        state: "error",
        message: "تعذر الاتصال بالخادم. تحقق من رابط الخادم أو إعدادات Android HTTP.",
        status: normalizedError.status,
        technicalMessage: getTechnicalMessage(error, normalizedError),
      });
    }
  };

  const runLoginCheck = async () => {
    if (!email.trim() || !password) {
      setLoginState({
        state: "error",
        message: "أدخل البريد وكلمة المرور لاختبار تسجيل الدخول بدون حفظ البيانات.",
      });
      return;
    }

    setLoginState({ state: "loading", message: null });

    try {
      await loginApi({
        email: email.trim(),
        password,
      });

      setLoginState({
        state: "success",
        message: "نجح اختبار تسجيل الدخول. لم يتم حفظ كلمة المرور أو التوكنات من هذه الشاشة.",
        endpoint: "/api/auth/login/",
      });
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      setLoginState({
        state: "error",
        message: normalizedError.message,
        status: normalizedError.status,
        endpoint: "/api/auth/login/",
        technicalMessage: getTechnicalMessage(error, normalizedError),
      });
    }
  };

  return (
    <AppScreen backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            فحص اتصال API
          </AppText>
          <AppText color="text.secondary" variant="body">
            شاشة داخلية لفحص الاتصال. لا تعرض التوكنات ولا تحفظ كلمات المرور.
          </AppText>
        </View>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="label" weight="semiBold">
            API_BASE_URL
          </AppText>
          <AppText color="text.secondary" selectable variant="bodySmall">
            {env.API_BASE_URL}
          </AppText>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppButton
            fullWidth
            loading={healthState.state === "loading"}
            onPress={runHealthCheck}
            title="اختبار health"
          />
          {renderResult(healthState)}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppButton
            fullWidth
            loading={educationState.state === "loading"}
            onPress={runEducationStagesCheck}
            title="اختبار المراحل الدراسية"
            variant="secondary"
          />
          {renderResult(educationState)}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="label" weight="semiBold">
            اختبار Login اختياري
          </AppText>
          <AppText color="text.secondary" variant="bodySmall">
            أدخل بيانات اختبار يدويًا. لا توجد بيانات ثابتة داخل الكود.
          </AppText>
          <AppTextInput
            autoCapitalize="none"
            keyboardType="email-address"
            label="البريد الإلكتروني"
            onChangeText={setEmail}
            placeholder="student@example.com"
            value={email}
          />
          <AppPasswordInput
            label="كلمة المرور"
            onChangeText={setPassword}
            placeholder="........"
            value={password}
          />
          <AppButton
            fullWidth
            loading={loginState.state === "loading"}
            onPress={runLoginCheck}
            title="اختبار تسجيل الدخول"
            variant="outline"
          />
          {renderResult(loginState)}
        </AppCard>
      </View>
    </AppScreen>
  );
};
