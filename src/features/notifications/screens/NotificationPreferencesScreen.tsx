import { ui } from "../../../config/language";
import React, { useState } from "react";
import { Switch, View } from "react-native";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuthStore } from "../../../store/authStore";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import {
  isOfflineNotificationPreferencesError,
  useNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from "../api/notificationsQueries";
import { usePushDeviceRegistration } from "../hooks/usePushDeviceRegistration";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferenceKey,
  type NotificationPreferences,
} from "../types";

type PreferenceGroup = "updates" | "channels";

type PreferenceDefinition = {
  key: NotificationPreferenceKey;
  group: PreferenceGroup;
  label: string;
  description: string;
};

const preferenceDefinitions: readonly PreferenceDefinition[] = [
  {
    key: "ai_jobs_enabled",
    group: "updates",
    label: "نتائج الذكاء الاصطناعي",
    description: "تنبيه عند اكتمال مهام الذكاء الاصطناعي.",
  },
  {
    key: "study_reminders_enabled",
    group: "updates",
    label: "تذكيرات الدراسة",
    description: "تذكيرات خطة الدراسة والمهام اليومية.",
  },
  {
    key: "billing_updates_enabled",
    group: "updates",
    label: "تحديثات الدفع وشام كاش",
    description: "تحديثات الاشتراك والمحفظة وإيصالات شام كاش.",
  },
  {
    key: "in_app_enabled",
    group: "channels",
    label: "الإشعارات داخل التطبيق",
    description: "إظهار التنبيهات داخل مركز الإشعارات في التطبيق.",
  },
  {
    key: "push_enabled",
    group: "channels",
    label: "إشعارات الدفع",
    description: "إرسال التنبيهات إلى هذا الجهاز عند إغلاق التطبيق.",
  },
];

/** Maps server preferences onto the notification categories filtered from the in-app feed. */
export const hiddenNotificationCategories = (preferences: NotificationPreferences): string[] => {
  const hidden: string[] = [];
  if (!preferences.ai_jobs_enabled) hidden.push("ai", "quiz");
  if (!preferences.study_reminders_enabled) hidden.push("study", "plan");
  if (!preferences.billing_updates_enabled) hidden.push("subscription");
  return hidden;
};

export function useActivityPreferences() {
  const id = useAuthStore((state) => state.user?.id);
  const query = useNotificationPreferencesQuery();
  const preferences = query.data?.preferences ?? DEFAULT_NOTIFICATION_PREFERENCES;
  return {
    id,
    query,
    preferences,
    hidden: hiddenNotificationCategories(preferences),
    inAppEnabled: preferences.in_app_enabled,
    source: query.data?.source,
  };
}

export function NotificationPreferencesScreen() {
  const { id, query } = useActivityPreferences();
  const preferences = query.data?.preferences ?? null;
  const update = useUpdateNotificationPreferencesMutation();
  const push = usePushDeviceRegistration({ auto: false });
  const [saved, setSaved] = useState(false);
  const [pushNotice, setPushNotice] = useState<{ tone: "success" | "error"; message: string } | null>(
    null,
  );

  if (!id) {
    return (
      <AppShell scroll>
        <AppErrorState title={ui("تعذّر تحميل التفضيلات")} onAction={() => void query.refetch()} />
      </AppShell>
    );
  }

  if (query.isError && !query.data) {
    return (
      <AppShell scroll>
        <AppErrorState
          title={ui("تعذّر تحميل التفضيلات")}
          description={query.error.message}
          onAction={() => void query.refetch()}
        />
      </AppShell>
    );
  }

  if (!preferences) {
    return (
      <AppShell scroll>
        <AppLoading />
      </AppShell>
    );
  }

  const offlineQueued =
    query.data?.source === "cache" || isOfflineNotificationPreferencesError(update.error);
  const blockingError = update.isError && !offlineQueued;

  const togglePreference = (key: NotificationPreferenceKey, value: boolean) => {
    setSaved(false);
    if (key === "push_enabled") {
      setPushNotice(null);
      if (value) {
        void push.register({ requestPermission: true }).then((result) => {
          if (result.status === "registered") {
            setPushNotice({ tone: "success", message: ui("إشعارات الدفع مفعّلة على هذا الجهاز.") });
          } else if (result.status === "permission_required") {
            setPushNotice({
              tone: "error",
              message: ui("اسمح بإشعارات النظام لتفعيل إشعارات الدفع."),
            });
          } else if (result.status === "denied") {
            setPushNotice({
              tone: "error",
              message: ui("لم يُسمح بالإشعارات. يمكنك تفعيلها من إعدادات الجهاز."),
            });
          } else if (result.status === "unavailable") {
            setPushNotice({
              tone: "error",
              message: ui("إشعارات الدفع غير متاحة على هذا الجهاز."),
            });
          } else if (result.status === "failed") {
            setPushNotice({
              tone: "error",
              message: ui("تعذّر تسجيل إشعارات الدفع على هذا الجهاز."),
            });
          }
        });
      } else {
        void push.unregister();
      }
    }
    update.mutate(
      { [key]: value },
      {
        onSuccess: () => setSaved(true),
        onError: () => setSaved(false),
      },
    );
  };

  const syncNow = () => {
    setSaved(false);
    void query.refetch().then((result) => {
      if (result.data?.source === "server") {
        update.reset();
        setSaved(true);
      }
    });
  };

  return (
    <AppShell scroll>
      <View style={{ gap: spacing.lg }}>
        <AppText color="text.muted">
          {ui("تحكم في الإشعارات التي تصلك من برّاق. تُحفظ تفضيلاتك في حسابك وتتزامن بين أجهزتك.")}
        </AppText>

        {offlineQueued ? (
          <AppCard style={{ gap: spacing.sm }}>
            <AppText color="semantic.warning" variant="bodySmall" accessibilityLiveRegion="polite">
              {ui("تعذّر الاتصال بالخادم. تُحفظ تغييراتك على هذا الجهاز وستتم المزامنة عند عودة الاتصال.")}
            </AppText>
            <AppButton
              title={ui("مزامنة الآن")}
              variant="secondary"
              size="sm"
              loading={query.isFetching}
              disabled={query.isFetching}
              onPress={syncNow}
            />
          </AppCard>
        ) : null}

        {blockingError ? (
          <AppText color="semantic.error" variant="bodySmall" accessibilityLiveRegion="polite">
            {update.error?.message ?? ui("تعذّر حفظ التفضيلات")}
          </AppText>
        ) : null}

        {(["updates", "channels"] as const).map((group) => (
          <AppCard key={group} style={{ gap: spacing.md }}>
            <AppText variant="title" weight="bold">
              {group === "updates" ? ui("أنواع التحديثات") : ui("قنوات الإشعارات")}
            </AppText>
            {preferenceDefinitions
              .filter((item) => item.group === group)
              .map((item) => {
                const checked = preferences[item.key];
                return (
                  <View
                    key={item.key}
                    style={{
                      minHeight: 48,
                      flexDirection: getDirectionalRow(),
                      alignItems: "center",
                      gap: spacing.md,
                    }}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <AppText>{ui(item.label)}</AppText>
                      <AppText color="text.muted" variant="bodySmall">
                        {ui(item.description)}
                      </AppText>
                    </View>
                    <Switch
                      accessibilityLabel={ui(item.label)}
                      disabled={update.isPending}
                      value={checked}
                      onValueChange={(next) => togglePreference(item.key, next)}
                    />
                  </View>
                );
              })}
            {group === "channels" && pushNotice ? (
              <AppText
                color={pushNotice.tone === "success" ? "semantic.success" : "semantic.error"}
                variant="bodySmall"
                accessibilityLiveRegion="polite"
              >
                {pushNotice.message}
              </AppText>
            ) : null}
          </AppCard>
        ))}

        {saved ? (
          <AppText accessibilityLiveRegion="polite" color="semantic.success">
            {ui("تم الحفظ")}
          </AppText>
        ) : null}
      </View>
    </AppShell>
  );
}
