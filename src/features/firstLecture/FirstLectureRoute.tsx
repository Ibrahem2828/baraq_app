import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo } from "react";

import type { AppStackParamList } from "../../navigation/types";
import { useUserSubjectsQuery } from "../subjects/api/subjectsQueries";

import { FirstLectureScreen } from "./FirstLectureScreen";
import { createFirstLectureHandOff, pickLectureFile } from "./firstLectureServices";

type Props = NativeStackScreenProps<AppStackParamList, "FirstLecture">;

/**
 * Supplies the journey with the app's real ports. The journey itself stays
 * presentation only: it never waits on a job, because the progress screen it
 * opens already does that.
 */
export function FirstLectureRoute({ navigation }: Props) {
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const first = subjectsQuery.data?.results?.[0]?.subject;

  const services = useMemo(
    () => ({
      pickFile: pickLectureFile,
      // Unused in production: handOff takes over before either is reached.
      summarize: () => Promise.reject(new Error("unused")),
      createPlan: () => Promise.reject(new Error("unused")),
      handOff: createFirstLectureHandOff({
        subjectId: first?.id ?? null,
        subjectName: first?.name,
        openProgress: (jobId) =>
          navigation.replace("AIJobProgress", { jobId, label: "خُلاصة" }),
      }),
    }),
    [first?.id, first?.name, navigation],
  );

  return <FirstLectureScreen services={services} />;
}
