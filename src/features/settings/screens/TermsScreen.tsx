import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppCard, AppScreen, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";

type Section = { title: string; body: string };

// Draft terms text -- see the same note in PrivacyPolicyScreen.tsx: needs
// the team's legal review, and the effective date filled in, before public
// release. See RELEASE_STATUS.md.
const sections: Section[] = [
  {
    title: "قبول الشروط",
    body: "باستخدامك تطبيق برّاق فإنك توافق على شروط الاستخدام هذه وعلى سياسة الخصوصية المرفقة.",
  },
  {
    title: "طبيعة الخدمة",
    body:
      "برّاق منصة تعليمية مساعدة تعتمد على الذكاء الاصطناعي لتوليد اختبارات وملخصات وخطط دراسية وتوصيات بناءً على المصادر التي ترفعها. المحتوى المُولَّد أداة مساعدة للمراجعة والدراسة، وليس بديلاً عن المنهج الرسمي أو تقييم المعلم.",
  },
  {
    title: "حساب المستخدم",
    body:
      "أنت مسؤول عن سرية بيانات دخولك وعن كل نشاط يتم من خلال حسابك. يجب أن تكون المعلومات التي تقدّمها عند إنشاء الحساب دقيقة.",
  },
  {
    title: "المحتوى الذي ترفعه",
    body:
      "تبقى ملكية المصادر التعليمية التي ترفعها لك. بمجرد رفعها، تمنحنا ترخيصاً محدوداً لمعالجتها (بما في ذلك عبر مزوّد ذكاء اصطناعي خارجي) فقط لغرض تقديم ميزات التطبيق لك. يُمنع رفع محتوى يخالف حقوق الملكية الفكرية لطرف آخر.",
  },
  {
    title: "الاستخدام المقبول",
    body:
      "يُمنع استخدام التطبيق لأي غرض غير قانوني، أو لمحاولة استخراج أو إساءة استخدام نماذج الذكاء الاصطناعي، أو لانتحال شخصية غيرك.",
  },
  {
    title: "الاشتراكات والمدفوعات",
    body:
      "قد توفّر بعض الميزات ضمن خطط اشتراك مدفوعة. تُطبَّق شروط الفوترة والإلغاء كما هي موضحة عند الاشتراك داخل التطبيق أو في متجر التطبيقات.",
  },
  {
    title: "إخلاء المسؤولية",
    body:
      "نبذل جهدنا لضمان دقة المحتوى المُولَّد بالذكاء الاصطناعي، لكننا لا نضمن خلوّه التام من الأخطاء. يجب مراجعة النتائج قبل الاعتماد عليها أكاديمياً.",
  },
  {
    title: "إنهاء الحساب",
    body: "يمكنك حذف حسابك في أي وقت من الإعدادات. نحتفظ بحق تعليق أو إنهاء أي حساب يخالف هذه الشروط.",
  },
  {
    title: "التواصل معنا",
    body: "لأي استفسار بخصوص هذه الشروط، راسلنا على البريد الإلكتروني المذكور في صفحة الدعم داخل التطبيق.",
  },
];

// The owner supplies the publication date with the final legal text; until then no date line is shown.
const LEGAL_LAST_UPDATED: string | null = null;

export const TermsScreen = () => (
  <AppScreen backgroundColor="surface.background" scroll>
    <View style={{ gap: spacing["2xl"] }}>
      <View style={{ gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">{ui("شروط الاستخدام")}</AppText>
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
