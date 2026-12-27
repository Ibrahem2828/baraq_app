import { ui } from "../../../config/language";
import { CompanionRail } from "../../characters/components/CompanionRail";
import React, { useState } from "react";
import { View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useSourceCollectionCapabilitiesQuery, useSourceCollectionsQuery } from "../../sources/api/sourceCollectionsQueries";
import { Conversation } from "../../conversation/Conversation";
import { positive } from "../../conversation/content";
import { useStudentSourceCapabilitiesQuery, useStudentSourcesQuery } from "../../sources/api/sourcesQueries";
import type { Project } from "../types";

const statuses = { ready: "جاهز", uploaded: "مرفوع", processing: "قيد المعالجة", failed: "تعذرت المعالجة" };
type Props = { project: Project; navigation: NativeStackNavigationProp<AppStackParamList> };

export function WorkspaceTools({ project, navigation }: Props) {
  const [assistant, choose] = useState<"kholasa" | "khota">("kholasa");
  const [page, setPage] = useState(1);
  const [folderPage, setFolderPage] = useState(1);
  const [target, select] = useState<{ kind: "source" | "collection"; id: number }>();
  const folders = useSourceCollectionsQuery({ project: project.public_id, page: folderPage });
  const sources = useStudentSourcesQuery({ project: project.public_id, page, page_size: 10, ordering: "-updated_at" });
  const linked = folders.data?.results.filter(folder => folder.project === project.public_id) ?? [];
  const files = sources.data?.results.filter(file => {
    if (file.project) return file.project === project.public_id;
    const folder = file.collection;
    if (folder && typeof folder === "object" && folder.project) return folder.project === project.public_id;
    const id = file.collection_id ?? (typeof folder === "object" ? folder?.id : folder);
    return linked.some(item => String(item.id) === String(id));
  }) ?? [];

  const selected = target?.kind === "source"
    ? files.find(item => positive(item.id) === target.id && item.status === "ready")
    : linked.find(item => positive(item.id) === target?.id && item.status === "active");
  const source = useStudentSourceCapabilitiesQuery(selected && target?.kind === "source" ? target.id : undefined);
  const folder = useSourceCollectionCapabilitiesQuery(selected && target?.kind === "collection" ? target.id : undefined);
  const permissions = target?.kind === "source" ? source : folder;
  const switchPage = (next: number, setter: (value: number) => void) => {
    select(undefined);
    setter(next);
  };

  return (
    <View style={{ gap: spacing.md }}>
      <CompanionRail assistant={assistant} choose={choose} openCompanion={key => navigateTo(navigation, { fahes: "Fahes", sada: "Sada", rasheed: "Rasheed" }[key] as "Fahes" | "Sada" | "Rasheed")} />
      <AppCard style={{ gap: spacing.md }}>
        <AppText weight="bold">{ui("مصادر المشروع")} ({project.source_count})</AppText>
        {folders.isLoading || sources.isLoading ? <AppLoading label={ui("جارٍ تحميل المصادر")} /> :
          folders.isError || sources.isError ? <AppErrorState compact title={ui("تعذّر تحميل المصادر")}
            onAction={() => { void folders.refetch(); void sources.refetch(); }} /> :
          <>
            {linked.map(item => (
              <View key={item.id} style={{ gap: spacing.xs }}>
                <AppButton title={item.name} variant="secondary"
                  onPress={() => navigation.navigate("CollectionDetails", { collectionId: item.id })} />
                {item.status === "active" && !!positive(item.id) && <AppButton title={ui("استخدام المجلد")} variant="ghost"
                  onPress={() => select({ kind: "collection", id: Number(item.id) })} />}
              </View>
            ))}
            {folderPage > 1 && <AppButton variant="ghost" title={ui("المجلدات السابقة")} onPress={() => switchPage(folderPage - 1, setFolderPage)} />}
            {folders.data?.next && <AppButton variant="ghost" title={ui("المجلدات التالية")} onPress={() => switchPage(folderPage + 1, setFolderPage)} />}
            {files.map(file => (
              <AppCard variant="muted" key={file.id} style={{ gap: spacing.sm }}>
                <AppButton title={file.title} variant="ghost"
                  onPress={() => navigation.navigate("SourceDetails", { sourceId: file.id })} />
                <AppText variant="caption">{file.source_type.toUpperCase()} · {ui(statuses[file.status])}</AppText>
                {file.status === "ready" && !!positive(file.id) && <AppButton size="sm" title={assistant === "kholasa" ? ui("تلخيص الملف") : ui("بناء خطة")}
                  onPress={() => select({ kind: "source", id: Number(file.id) })} />}
              </AppCard>
            ))}
            {page > 1 && <AppButton title={ui("المصادر السابقة")} variant="ghost" onPress={() => switchPage(page - 1, setPage)} />}
            {sources.data?.next && <AppButton title={ui("المصادر التالية")} variant="ghost" onPress={() => switchPage(page + 1, setPage)} />}
            {!files.length && page === 1 && <AppText color="text.muted">{ui("لا توجد ملفات متاحة. ارفع ملفًا لبدء الدراسة.")}</AppText>}
            <AppButton title={ui("تحديث المصادر")} variant="ghost" loading={sources.isFetching || folders.isFetching}
              onPress={() => { void sources.refetch(); void folders.refetch(); }} />
          </>}
      </AppCard>
      {target && selected && !folders.isError && !sources.isError && <>
        <AppText weight="bold">{"title" in selected ? selected.title : selected.name}</AppText>
        {permissions.isError ? <AppErrorState compact title={ui("تعذر التحقق من الصلاحيات")} onAction={() => void permissions.refetch()} /> :
          !permissions.data ? <AppLoading label={ui("جارٍ التحقق من الصلاحيات")} /> :
          <Conversation embedded project={project.public_id} key={[project.public_id, target.kind, target.id, assistant].join("/")}
            initial={assistant} navigation={navigation}
            target={{ ...target, ready: permissions.isSuccess && !permissions.isFetching, capabilities: permissions.data }} />}
      </>}
    </View>
  );
}
