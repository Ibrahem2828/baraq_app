import React, { useRef, useState } from "react";
import {
  Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type TextProps,
} from "react-native";

import { normalizeApiError } from "../../services/api/errorNormalizer";
import { appThemes } from "../../theme/themes";
import {
  MAX_SOURCE_FILE_SIZE_BYTES,
  supportedSourceExtensions,
} from "../sources/utils/sourceFormatters";

export type LectureSource =
  | { kind: "file"; name: string; uri?: string; mimeType?: string; size?: number }
  | { kind: "text"; name: string; text: string }
  | { kind: "example"; name: string };

export type LectureSummary = {
  title: string;
  points: readonly { id: string; text: string; page?: number }[];
  cards: readonly { id: string; question: string; answer: string }[];
  topics: readonly string[];
};

type Detail = "قصير" | "متوسط" | "مفصّل";
type Stage = "welcome" | "source" | "summary" | "plan" | "schedule";
type PlanTask = { id: string; day: number; title: string; minutes: number };

export type FirstLectureServices = {
  pickFile: () => Promise<Extract<LectureSource, { kind: "file" }> | null>;
  summarize: (source: LectureSource, detail: Detail) => Promise<LectureSummary>;
  createPlan: (
    summary: LectureSummary, days: number, dailyMinutes: number,
  ) => Promise<readonly PlanTask[]>;
  openSource?: (source: LectureSource, page: number) => void;
  /**
   * Production hand-off. When given, the journey stops after the student has
   * chosen a source and a level of detail, and this starts the real kholasa
   * job and sends them into the app's own progress screen. Waiting, cancelling,
   * credit settlement, resuming after the app is backgrounded and routing to
   * the finished summary already live there; a second copy of that lifecycle
   * inside this screen would drift from it. `summarize` and `createPlan` then
   * go unused, and serve the offline preview.
   */
  handOff?: (source: LectureSource, detail: Detail) => Promise<void>;
};

type Props = {
  services: FirstLectureServices;
  demo?: boolean;
};

const kholasa = require("../../assets/characters/kholasa/character_kholasa_full.png");
const khota = require("../../assets/characters/khota/character_khota_pointing.png");
// The journey belongs to kholasa and hands over to khota, so it wears their
// colours -- taken from the theme, which owns them, rather than restated here.
// The handoff shipped #AF245B / #A72130, a shade off the brand's own pink and
// red; a screen that states its own colour is how the onboarding slides came
// to show kholasa in sada's purple.
const pink = appThemes.light.colors.characters.kholasa;
const red = appThemes.light.colors.characters.khota;
const number = (value: number) => new Intl.NumberFormat("ar-SY-u-nu-arab").format(value);
const example: LectureSource = { kind: "example", name: "مقدمة في علم الخلية" };
// The handoff allowed 50 MB; the server takes 25 (MAX_SOURCE_FILE_SIZE_BYTES).
// A student who picked a 40 MB lecture would have passed this check and then
// been refused at upload, so both limits are read from the app's own source
// rules rather than restated here.
const supportedFile = new RegExp("\\.(" + supportedSourceExtensions.join("|") + ")$", "i");
const maxFileBytes = MAX_SOURCE_FILE_SIZE_BYTES;
const detailOptions: readonly Detail[] = ["قصير", "متوسط", "مفصّل"];

function Label({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}

function Action({ label, onPress, secondary, danger, disabled }: {
  label: string; onPress: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [
        styles.action, danger && styles.redAction, secondary && styles.secondary,
        (pressed || disabled) && styles.dimmed,
      ]}>
      <Label style={[styles.actionText, secondary && styles.secondaryText]}>{label}</Label>
    </Pressable>
  );
}

function Options<T extends string | number>({ options, value, onChange, format }: {
  options: readonly T[]; value: T; onChange: (value: T) => void; format: (value: T) => string;
}) {
  return (
    <View style={styles.options}>
      {options.map(option => (
        <Pressable key={option} accessibilityRole="button"
          accessibilityState={{ selected: option === value }} onPress={() => onChange(option)}
          style={[styles.option, option === value && styles.optionSelected]}>
          <Label style={option === value ? styles.selectedText : undefined}>{format(option)}</Label>
        </Pressable>
      ))}
    </View>
  );
}

function CharacterGuide({ planner = false, message }: { planner?: boolean; message: string }) {
  return (
    <View style={styles.guide}>
      <Image source={planner ? khota : kholasa} style={styles.character} resizeMode="contain" />
      <View style={[styles.bubble, planner && styles.redBubble]}>
        <View style={[styles.tail, planner && styles.redBubble]} />
        <Label style={[styles.characterName, planner && styles.redText]}>
          {planner ? "خُطى" : "خُلاصة"}
        </Label>
        <Label style={styles.bubbleText}>{message}</Label>
      </View>
    </View>
  );
}

export function FirstLectureScreen({ services, demo = false }: Props) {
  const scroll = useRef<ScrollView>(null);
  const active = useRef(false);
  const [stage, setStage] = useState<Stage>("welcome");
  const [source, setSource] = useState<LectureSource | null>(null);
  const [showText, setShowText] = useState(false);
  const [draft, setDraft] = useState("");
  const [detail, setDetail] = useState<Detail>("متوسط");
  const [summary, setSummary] = useState<LectureSummary | null>(null);
  const [cardsOpen, setCardsOpen] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [days, setDays] = useState(3);
  const [dailyMinutes, setDailyMinutes] = useState(20);
  const [tasks, setTasks] = useState<readonly PlanTask[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const go = (next: Stage) => {
    setError("");
    setStage(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const run = async (message: string, fallback: string, operation: () => Promise<void>) => {
    if (active.current) return;
    active.current = true;
    setError("");
    setBusy(message);
    try {
      await operation();
    } catch (caught) {
      // The handoff threw the reason away and always showed its own sentence,
      // so a student out of credit, over the size limit or offline read the
      // same unhelpful line and could not tell what to do. The server's own
      // Arabic message is better than any wording guessed here; the fallback
      // is for errors that carry none.
      const normalized = normalizeApiError(caught);
      const own = caught instanceof Error ? caught.message : "";
      setError(normalized.message || own || fallback);
    } finally {
      active.current = false;
      setBusy("");
    }
  };

  const pick = () => {
    void run("جارٍ اختيار الملف…", "تعذّر فتح ملفات الجهاز. حاول مجدداً.", async () => {
      const file = await services.pickFile();
      if (!file) return;
      if (!supportedFile.test(file.name) || file.size === 0 || (file.size ?? 0) > maxFileBytes) {
        setError("اختر ملف PDF أو Word أو PowerPoint أو صورة أو صوتاً أو نصاً، بحجم لا يتجاوز ٢٥ م.ب.");
        return;
      }
      setSource(file);
      setShowText(false);
      go("source");
    });
  };

  const generate = () => {
    const input = showText ? { kind: "text" as const, name: "نص المحاضرة", text: draft.trim() } : source;
    if (!input || (input.kind === "text" && !input.text)) {
      setError("أضف مصدراً للمحاضرة أولاً.");
      return;
    }
    void run("خُلاصة ترتّب الأفكار…", "تعذّر إعداد الملخص. حاول مجدداً.", async () => {
      if (services.handOff) {
        setSource(input);
        await services.handOff(input, detail);
        return;
      }
      setSummary(await services.summarize(input, detail));
      setSource(input);
      setCardsOpen(false);
      setRevealed([]);
      go("summary");
    });
  };

  const createPlan = () => {
    if (!summary) return;
    void run("خُطى ترتّب المهام…", "تعذّر إعداد الخطة. حاول مجدداً.", async () => {
      setTasks(await services.createPlan(summary, days, dailyMinutes));
      go("schedule");
    });
  };

  const backTo = { source: "welcome", summary: "source", plan: "summary", schedule: "plan" } as const;
  const heading = {
    welcome: "أول محاضرة", source: "رفع محاضرة", summary: "ملخص المحاضرة",
    plan: "إعداد الخطة", schedule: "خطة المراجعة",
  }[stage];
  const step = { welcome: 0, source: 0, summary: 1, plan: 2, schedule: 2 }[stage];

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        {stage !== "welcome" && (
          <Pressable accessibilityRole="button" accessibilityLabel="رجوع" disabled={!!busy}
            onPress={() => go(backTo[stage])} style={styles.back}>
            <Label style={styles.backGlyph}>›</Label>
          </Pressable>
        )}
        <Label accessibilityRole="header" style={[styles.headerTitle, stage === "welcome" && styles.wordmark]}>
          {stage === "welcome" ? "برّاق" : heading}
        </Label>
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.progress}>
          {["المحاضرة", "الملخص", "الخطة"].map((label, index) => (
            <View key={label} style={styles.progressItem}>
              <View style={[styles.progressLine, index <= step && styles.progressActive]} />
              <Label style={[styles.step, index === step && styles.selectedText]}>{label}</Label>
            </View>
          ))}
        </View>
        {demo && <Label style={styles.demoText}>نموذج تجريبي · ملفاتك لا تُرسل</Label>}
        {error ? <Label accessibilityRole="alert" style={styles.error}>{error}</Label> : null}
        {stage === "welcome" && (
          <>
            <View style={styles.intro}>
              <Label accessibilityRole="header" style={styles.title}>أول محاضرة</Label>
              <Label style={styles.subtitle}>من محاضرة طويلة إلى أفكار تراجعها وخطة تمشي عليها.</Label>
            </View>
            <View style={styles.hero}>
              <CharacterGuide message="ارفع محاضرتك وبطلّع لك أهم الأفكار." />
              <Label accessible={false} style={styles.arrow}>↓</Label>
              <Action label={busy || "ارفع محاضرة"} onPress={pick} disabled={!!busy} />
              <Action label="الصق نصاً" secondary disabled={!!busy} onPress={() => {
                setShowText(true);
                go("source");
              }} />
            </View>
            {demo && <Action label="جرّب بمحاضرة جاهزة" secondary disabled={!!busy} onPress={() => {
              setSource(example);
              setShowText(false);
              go("source");
            }} />}
          </>
        )}
        {stage === "source" && (
          <>
            {showText ? (
              <View style={styles.card}>
                <Label style={styles.section}>نص المحاضرة</Label>
                <TextInput accessibilityLabel="نص المحاضرة" multiline value={draft}
                  editable={!busy} onChangeText={setDraft} placeholder="الصق نص محاضرتك هنا"
                  placeholderTextColor="#736673" style={styles.input} />
              </View>
            ) : (
              <View style={styles.card}>
                <Label style={styles.overline}>المصدر المختار</Label>
                <Label style={styles.section}>{source?.name}</Label>
              </View>
            )}
            <Action label={showText ? "اختر ملفاً من الجهاز" : "تغيير الملف"} secondary
              onPress={pick} disabled={!!busy} />
            <View style={styles.card}>
              <Label style={styles.section}>مستوى التفصيل</Label>
              <Options options={detailOptions} value={detail} onChange={setDetail} format={value => value} />
            </View>
            <Action label={busy || "ابدأ التلخيص"} onPress={generate} disabled={!!busy} />
          </>
        )}
        {stage === "summary" && summary && (
          <>
            <View style={styles.card}>
              <Label style={styles.overline}>خُلاصة · ملخص المحاضرة</Label>
              <Label accessibilityRole="header" style={styles.title}>{summary.title}</Label>
              {demo && <Label style={styles.demoText}>محتوى تعليمي تجريبي عن الخلية.</Label>}
              {source?.kind !== "example" && demo && (
                <Label style={styles.demoText}>هذه النتيجة مثال جاهز لعرض الرحلة.</Label>
              )}
              <Label style={styles.section}>أهم الأفكار</Label>
              {summary.points.map(point => (
                <View key={point.id} style={styles.point}>
                  <Label style={styles.pointText}>{point.text}</Label>
                  {point.page && source && services.openSource ? (
                    <Pressable accessibilityRole="button" style={styles.sourceLink}
                      onPress={() => services.openSource?.(source, point.page!)}>
                      <Label style={styles.selectedText}>المصدر · ص {number(point.page)}</Label>
                    </Pressable>
                  ) : point.page && <Label style={styles.demoText}>المصدر · ص {number(point.page)}</Label>}
                </View>
              ))}
            </View>
            {summary.cards.length > 0 && (
              <Action label={cardsOpen ? "إخفاء بطاقات المراجعة" : "راجع البطاقات"} secondary
                onPress={() => setCardsOpen(value => !value)} />
            )}
            {cardsOpen && summary.cards.map(card => (
              <View key={card.id} style={styles.card}>
                <Label style={styles.section}>{card.question}</Label>
                {revealed.includes(card.id) ? <Label>{card.answer}</Label> : (
                  <Action label="اكشف الإجابة" secondary
                    onPress={() => setRevealed(values => [...values, card.id])} />
                )}
              </View>
            ))}
            <View style={[styles.hero, styles.planHero]}>
              <CharacterGuide planner message="أوزّع لك مراجعة هذه المحاضرة على أيامك؟" />
              <Action label="حوّل الملخص إلى خطة" danger onPress={() => go("plan")} />
            </View>
          </>
        )}
        {stage === "plan" && summary && (
          <>
            <View style={styles.card}>
              <Label style={[styles.overline, styles.redText]}>خُطى · خطة المراجعة</Label>
              <Label style={styles.title}>{summary.title}</Label>
              <Label>مواضيع المحاضرة جاهزة للمراجعة.</Label>
              {summary.topics.map(topic => <Label key={topic} style={styles.topic}>{topic}</Label>)}
            </View>
            <View style={styles.card}>
              <Label style={styles.section}>أيام المراجعة</Label>
              <Options options={[2, 3, 5]} value={days} onChange={setDays} format={number} />
              <Label style={styles.section}>الدقائق المتاحة يومياً</Label>
              <Options options={[10, 20, 30]} value={dailyMinutes} onChange={setDailyMinutes} format={number} />
            </View>
            <Action label={busy || "أنشئ خطة المراجعة"} danger onPress={createPlan} disabled={!!busy} />
          </>
        )}
        {stage === "schedule" && (
          <>
            <View style={[styles.card, styles.planHero]}>
              <Label style={[styles.overline, styles.redText]}>خُطى</Label>
              <Label accessibilityRole="header" style={styles.title}>خطة المراجعة جاهزة</Label>
              <Label>{summary?.title}</Label>
            </View>
            {tasks.map(task => (
              <View key={task.id} style={styles.card}>
                <Label style={styles.overline}>اليوم {number(task.day)} · {number(task.minutes)} دقيقة</Label>
                <Label style={styles.section}>{task.title}</Label>
              </View>
            ))}
            <Action label="العودة إلى الملخص" secondary onPress={() => go("summary")} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, direction: "rtl", backgroundColor: "#FBF8F5" },
  text: { fontFamily: "IBMPlexSansArabic-Regular", color: "#241C25", fontSize: 16, lineHeight: 26, textAlign: "right", writingDirection: "rtl" },
  header: { height: 66, alignItems: "center", justifyContent: "center", borderBottomColor: "#ECE4E6", borderBottomWidth: 1 },
  headerTitle: { fontFamily: "IBMPlexSansArabic-Bold", fontSize: 21, lineHeight: 32 },
  wordmark: { color: pink, fontSize: 29, lineHeight: 40 },
  back: { position: "absolute", start: 12, zIndex: 1, width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  backGlyph: { writingDirection: "ltr", fontSize: 38, lineHeight: 43 },
  content: { padding: 20, paddingBottom: 32, gap: 14 },
  progress: { flexDirection: "row", gap: 8 },
  progressItem: { flex: 1, gap: 4 },
  progressLine: { height: 3, borderRadius: 6, backgroundColor: "#EAE1E3" },
  progressActive: { backgroundColor: pink },
  step: { color: "#625460", fontSize: 13, lineHeight: 20, textAlign: "center" },
  demoText: { color: "#6D5D69", fontSize: 13, lineHeight: 21 },
  intro: { gap: 5, paddingVertical: 8 },
  title: { fontFamily: "IBMPlexSansArabic-Bold", fontSize: 28, lineHeight: 39 },
  subtitle: { color: "#665662", fontSize: 15, lineHeight: 24 },
  hero: { backgroundColor: "#FFF0F5", padding: 13, borderRadius: 25, borderWidth: 1, borderColor: "#EFD1DB", gap: 8 },
  planHero: { backgroundColor: "#FFF1EE", borderColor: "#EFCFCB" },
  guide: { flexDirection: "row", alignItems: "center", gap: 6 },
  character: { width: "39%", height: 143 },
  bubble: { flex: 1, backgroundColor: "#FFFDFE", borderColor: "#DE9CB8", borderWidth: 1, borderRadius: 17, padding: 10 },
  tail: { position: "absolute", width: 11, height: 11, start: -6, top: "53%", borderStartWidth: 1, borderBottomWidth: 1, borderColor: "#DE9CB8", backgroundColor: "#FFFDFE", transform: [{ rotate: "45deg" }] },
  redBubble: { borderColor: "#DC9A97" },
  characterName: { color: pink, fontFamily: "IBMPlexSansArabic-Bold", fontSize: 14 },
  redText: { color: red },
  bubbleText: { fontFamily: "IBMPlexSansArabic-SemiBold", fontSize: 16, lineHeight: 26 },
  arrow: { color: pink, alignSelf: "flex-start", marginStart: "18%", fontSize: 23, lineHeight: 27 },
  action: { minHeight: 51, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 15, backgroundColor: pink, justifyContent: "center", alignItems: "center" },
  redAction: { backgroundColor: red },
  actionText: { fontFamily: "IBMPlexSansArabic-Bold", color: "#FFF", textAlign: "center" },
  secondary: { backgroundColor: "transparent", borderWidth: 1, borderColor: "#D7A8B9" },
  secondaryText: { color: pink },
  dimmed: { opacity: 0.65 },
  card: { backgroundColor: "#FFF", borderColor: "#EDE4E8", borderWidth: 1, borderRadius: 20, padding: 15, gap: 10 },
  overline: { fontFamily: "IBMPlexSansArabic-SemiBold", color: pink, fontSize: 13, lineHeight: 21 },
  section: { fontFamily: "IBMPlexSansArabic-Bold", fontSize: 18, lineHeight: 28 },
  input: { minHeight: 140, padding: 10, textAlign: "right", textAlignVertical: "top", borderRadius: 12, borderWidth: 1, borderColor: "#D9CCD2", fontSize: 16, fontFamily: "IBMPlexSansArabic-Regular", color: "#241C25" },
  options: { flexDirection: "row", gap: 6 },
  option: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 11, borderColor: "#E7DAE0", borderWidth: 1 },
  optionSelected: { backgroundColor: "#FCE7EF", borderColor: pink },
  selectedText: { color: pink, fontFamily: "IBMPlexSansArabic-Bold" },
  point: { borderStartWidth: 3, borderStartColor: "#E5A6BF", paddingStart: 10 },
  pointText: { fontSize: 16 },
  sourceLink: { minHeight: 48, justifyContent: "center" },
  topic: { backgroundColor: "#FCF3F0", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 4 },
  error: { color: "#8C1825", backgroundColor: "#FCE9E8", borderRadius: 10, padding: 10 },
});
