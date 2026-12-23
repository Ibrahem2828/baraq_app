import React from "react";

import { useAuthStore } from "../../../store/authStore";
import { shouldShowStudyAidNotice, STUDY_AID_NOTICE_TEXT, STUDY_AID_NOTICE_TITLE } from "../utils/studyAidNotice";
import { NoticeBanner } from "./NoticeBanner";

/** Non-clinical notice for AI result screens; renders nothing for school students. */
export const StudyAidNotice = () => {
  const faculty = useAuthStore((state) => state.studentProfile?.faculty);
  if (!shouldShowStudyAidNotice(faculty)) return null;
  return <NoticeBanner testID="study-aid-notice" text={STUDY_AID_NOTICE_TEXT} title={STUDY_AID_NOTICE_TITLE} />;
};
