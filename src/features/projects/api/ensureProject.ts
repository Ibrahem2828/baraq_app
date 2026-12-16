import { createProjectApi, getProjectsApi } from "./projectsApi";
import type { Project } from "../types";

/**
 * The backend requires every source and every folder to belong to a project (F-51). The student never
 * has to think about projects: before the first folder or upload the app finds the student's project
 * for the chosen subject, or creates one named after the subject. A subject-less upload goes to a
 * single general project.
 */
export const GENERAL_PROJECT_TITLE = "مساحتي العامة";

const PAGE_SIZE = 100;
// Guard against an endless `next` chain; 10 pages is 1000 projects, far beyond a real student.
const MAX_PAGES = 10;

export type EnsureProjectInput = {
  /** Subject id, or null/undefined for "no subject". */
  id: number | null | undefined;
  /** Display name, used as the title of a newly created project. */
  name?: string | null;
};

export type EnsureProjectResult = {
  project: Project;
  created: boolean;
};

const inFlight = new Map<string, Promise<EnsureProjectResult>>();

const matches = (candidate: Project, subjectId: number | null) =>
  subjectId === null
    ? candidate.subject === null && candidate.title === GENERAL_PROJECT_TITLE
    : candidate.subject === subjectId;

const findExisting = async (subjectId: number | null): Promise<Project | null> => {
  for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber += 1) {
    const page = await getProjectsApi({ status: "active", page_size: PAGE_SIZE, page: pageNumber });
    const hit = page.results.find((candidate) => matches(candidate, subjectId));

    if (hit) {
      return hit;
    }

    if (!page.next) {
      return null;
    }
  }

  return null;
};

const run = async (subjectId: number | null, name: string | null | undefined): Promise<EnsureProjectResult> => {
  const existing = await findExisting(subjectId);

  if (existing) {
    return { project: existing, created: false };
  }

  const title = (subjectId === null ? GENERAL_PROJECT_TITLE : name?.trim()) || GENERAL_PROJECT_TITLE;
  const project = await createProjectApi(subjectId === null ? { title } : { title, subject: subjectId });

  return { project, created: true };
};

export const ensureProjectForSubject = ({ id, name }: EnsureProjectInput): Promise<EnsureProjectResult> => {
  const subjectId = id ?? null;
  const key = subjectId === null ? "general" : `subject:${subjectId}`;
  const pending = inFlight.get(key);

  // Two quick taps (or an upload and a folder created together) share one lookup and at most one create.
  if (pending) {
    return pending;
  }

  const promise = run(subjectId, name).finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, promise);

  return promise;
};
