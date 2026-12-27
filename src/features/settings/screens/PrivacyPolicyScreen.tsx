import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

type Section = { title: string; body: string };

// Draft policy text -- functionally complete for store submission (Apple and
// Google both require a real, reachable privacy policy), but it must go
// through the team's own legal review before the public release it
// describes, and the effective date/contact email below must be filled in
// for real. See RELEASE_STATUS.md.
const sections: Section[] = [
  {
    title: "من نحن والبيانات التي نجمعها",
    body:
      "يقدّم تطبيق برّاق أدوات تعليمية بمساعدة الذكاء الاصطناعي (فاحص، خُطى، رشيد، خُلاصة، صدى). عند استخدامك للتطبيق نجمع: بيانات الحساب (البريد الإلكتروني، الاسم، المرحلة الدراسية)، المصادر التعليمية التي ترفعها (ملفات، نصوص، تسجيلات صوتية)، نتائج الاختبارات والخطط الدراسية، وسجل تفاعلك مع الشخصيات الذكية.",
  },
  {
    title: "كيف نستخدم بياناتك",
    body:
      "نستخدم بياناتك لتشغيل الميزات التي تطلبها مباشرة: توليد الاختبارات والملخصات وخطط الدراسة والتوصيات، وتتبّع تقدّمك الدراسي، وتحسين جودة النتائج. لا نبيع بياناتك الشخصية لأي طرف ثالث لأغراض تسويقية.",
  },
  {
    title: "مشاركة البيانات مع مزوّدي الذكاء الاصطناعي",
    body:
      "لتوليد الاختبارات والملخصات والتوصيات، تُرسل محتويات مصادرك التعليمية (وليس بيانات حسابك الشخصية) إلى مزوّد نموذج لغوي خارجي (OpenAI) لمعالجتها فقط، بموجب اتفاقيات معالجة بيانات معه. لا تُستخدم بياناتك لتدريب نماذج عامة إلا بموافقتك الصريحة والمنفصلة إن وُجدت هذه الميزة.",
  },
  {
    title: "تخزين البيانات وحمايتها",
    body:
      "تُخزَّن بياناتك على خوادم مؤمَّنة مع تشفير الاتصال (HTTPS) وتشفير بيانات الدخول الحساسة على جهازك. نطبّق ضوابط وصول صارمة على فريقنا الداخلي، ونحتفظ ببياناتك طوال فترة نشاط حسابك.",
  },
  {
    title: "حقوقك",
    body:
      "يمكنك في أي وقت طلب الاطلاع على بياناتك، تصحيحها، تنزيل نسخة منها، أو حذف حسابك وكل بياناته المرتبطة بشكل نهائي من خلال إعدادات التطبيق أو بالتواصل معنا.",
  },
  {
    title: "المستخدمون القُصَّر",
    body:
      "إذا كان عمرك أقل من 18 عاماً، يجب استخدام التطبيق بإشراف ولي الأمر وبموافقته على هذه السياسة نيابة عنك.",
  },
  {
    title: "التواصل معنا",
    body: "لأي استفسار بخصوص خصوصية بياناتك، راسلنا على البريد الإلكتروني المذكور في صفحة الدعم داخل التطبيق.",
  },
];

// The owner supplies the publication date with the final legal text; until then no date line is shown.
const LEGAL_LAST_UPDATED: string | null = null;

export const PrivacyPolicyScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">{ui("سياسة الخصوصية")}</AppText>
        {LEGAL_LAST_UPDATED ? (
          <AppText color="text.secondary" variant="body">{ui("آخر تحديث:")}{" "}{LEGAL_LAST_UPDATED}
          </AppText>
        ) : null}
      </View>

      {sections.map((section) => (
        <AppCard key={section.title} style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="h3" weight="bold">
            {section.title}
          </AppText>
          <AppText color="text.secondary" variant="body">
            {section.body}
          </AppText>
        </AppCard>
      ))}
    </View>
  </AppScreen>
);
