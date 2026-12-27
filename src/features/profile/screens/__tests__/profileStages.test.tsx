import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { EducationStage, StudentProfile } from "../../types";
import { ProfileSetupScreen } from "../ProfileSetupScreen";
import { EditProfileScreen } from "../EditProfileScreen";

const stage = (
  id: number,
  name: string,
  extra: Pick<EducationStage, "faculty" | "study_year"> = { faculty: "", study_year: null },
): EducationStage => ({ id, name, description: "", order: id, is_active: true, ...extra });

// Mirrors the release backend: the five school stages plus health-faculty stages per study year.
const mockStages: EducationStage[] = [
  stage(1, "بكالوريا"),
  stage(2, "الابتدائية"),
  stage(3, "المتوسطة"),
  stage(4, "الثانوية"),
  stage(5, "الجامعة"),
  stage(11, "الطب البشري - السنة الأولى", { faculty: "medicine", study_year: 1 }),
  stage(12, "الطب البشري - السنة الثانية", { faculty: "medicine", study_year: 2 }),
  stage(13, "الطب البشري - السنة الثالثة", { faculty: "medicine", study_year: 3 }),
  stage(21, "الصيدلة - السنة الأولى", { faculty: "pharmacy", study_year: 1 }),
  stage(22, "الصيدلة - السنة الثانية", { faculty: "pharmacy", study_year: 2 }),
  stage(31, "طب الأسنان - السنة الأولى", { faculty: "dentistry", study_year: 1 }),
  stage(32, "طب الأسنان - السنة الثانية", { faculty: "dentistry", study_year: 2 }),
];
const mockSchoolStages = mockStages.filter((item) => item.faculty === "");

const mockSetup = jest.fn();
const mockUpdateUser = jest.fn();
const mockUpdateProfile = jest.fn();
const mockClearSubjects = jest.fn();
const mockNavigation = {
  replace: jest.fn(),
  navigate: jest.fn(),
  goBack: jest.fn(),
  isFocused: () => true,
};
const mockAuthState: {
  user: { full_name: string; phone_number: string } | null;
  studentProfile: Partial<StudentProfile> | null;
} = { user: null, studentProfile: null };

function renderScreen<P extends object>(Component: React.ComponentType<P>, params = {}) {
  const props = { navigation: mockNavigation, route: { params } } as unknown as P;
  return render(<Component {...props} />);
}

jest.mock("../../../../hooks/useAuth", () => ({ useAuth: () => mockAuthState }));
jest.mock("../../api/profileQueries", () => ({
  useEducationStagesQuery: () => ({ data: mockStages, isLoading: false, isError: false }),
  useSetupStudentProfileMutation: () => ({ mutateAsync: mockSetup, isPending: false, error: null }),
  useUpdateCurrentUserMutation: () => ({ mutateAsync: mockUpdateUser, isPending: false, error: null }),
  useUpdateStudentProfileMutation: () => ({ mutateAsync: mockUpdateProfile, isPending: false, error: null }),
}));
jest.mock("../../../../store/appStore", () => ({ useAppStore: () => mockClearSubjects }));
jest.mock("../../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 0 }));
jest.mock("../../../../assets/assets", () => ({ assets: { characters: { rasheed: {} } } }));
jest.mock("../../../characters/components/CharacterHeroCard", () => ({ CharacterHeroCard: () => null }));
jest.mock("../../../../design/components", () => ({
  BaraqSelectableCard: jest.requireActual("react-native").Pressable,
  BaraqSectionHeader: jest.requireActual("react-native").View,
}));
jest.mock("../../../../components/layout", () => ({ AppShell: jest.requireActual("react-native").View }));
jest.mock("../../../../components/animated", () => ({ PressableScale: jest.requireActual("react-native").Pressable }));
jest.mock("../../../../design/motion/useReducedMotion", () => ({ useReducedMotion: () => true }));
jest.mock("../../../../hooks/useAppTheme", () => ({
  useAppTheme: () => {
    const { colors } = jest.requireActual("../../../../theme/themes").appThemes.light;
    const { resolveColor } = jest.requireActual("../../../../theme/colors");
    return { colors, mode: "light", resolveColor: (value: string) => resolveColor(value, colors) };
  },
}));
jest.mock("../../../../components/ui", () => ({
  AppButton: jest.requireActual("../../../../components/ui/AppButton").AppButton,
  AppText: jest.requireActual("../../../../components/ui/AppText").AppText,
  AppScreen: jest.requireActual("react-native").View,
  AppCard: jest.requireActual("react-native").View,
  AppChip: jest.requireActual("../../../../components/ui/AppChip").AppChip,
  AppIcon: () => null,
}));
jest.mock("../../../../components/forms", () => ({
  AppTextInput: jest.requireActual("../../../../components/forms/AppTextInput").AppTextInput,
  AppSelectField: jest.requireActual("../../../../components/forms/AppSelectField").AppSelectField,
  ChipChoiceField: jest.requireActual("../../../../components/forms/ChipChoiceField").ChipChoiceField,
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockAuthState.user = null;
  mockAuthState.studentProfile = null;
});
const typeIn = (name: string, value: string) => fireEvent.changeText(screen.getByLabelText(name), value);
const press = (id: string) => fireEvent.press(screen.getByTestId(id));
const openStagePicker = () => fireEvent.press(screen.getByTestId("academic-stage"));
const save = () => fireEvent.press(screen.getByText("حفظ التعديلات"));

describe("ProfileSetupScreen with the release stages", () => {
  test("school choice lists every school stage from the API and no faculty stage", () => {
    renderScreen(ProfileSetupScreen);

    // School is the default; open the stage picker and every school stage from the API is selectable.
    openStagePicker();
    for (const item of mockSchoolStages) {
      expect(screen.getByText(item.name)).toBeTruthy();
    }
    expect(screen.getByText("بكالوريا")).toBeTruthy();
    expect(screen.getByText("الابتدائية")).toBeTruthy();
    expect(screen.getByText("المتوسطة")).toBeTruthy();
    expect(screen.getByText("الثانوية")).toBeTruthy();
    expect(screen.getByText("الجامعة")).toBeTruthy();
    for (const item of mockStages.filter((entry) => entry.faculty !== "")) {
      expect(screen.queryByText(item.name)).toBeNull();
    }
  });

  test("every health faculty with stages is offered as a student type", () => {
    renderScreen(ProfileSetupScreen);
    for (const label of ["مدرسي", "الطب البشري", "الصيدلة", "طب الأسنان"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
  });

  it("requires an independent field and persists it through the supported profile schema", async () => {
    mockSetup.mockResolvedValueOnce({ is_setup_completed: true });
    renderScreen(ProfileSetupScreen);
    fireEvent.press(screen.getByText("مناهج / دراسة حرة"));
    openStagePicker();
    fireEvent.press(screen.getByText(mockSchoolStages[0].name));
    typeIn("الصف الدراسي", "الأول");
    press("academic-submit");
    expect(await screen.findByText("أدخل المنهج أو المجال المستقل.")).toBeTruthy();
    expect(mockSetup).not.toHaveBeenCalled();
    typeIn("المنهج أو المجال المستقل", "الفيزياء");
    press("academic-submit");
    await waitFor(() => expect(mockSetup).toHaveBeenCalledWith(expect.objectContaining({
      education_stage: mockSchoolStages[0].id, grade_level: "الأول", independent_curriculum: "الفيزياء", specialization: undefined,
    })));
  });

  test.each(mockSchoolStages)("selecting school stage $name submits its stage id", async (chosen) => {
    mockSetup.mockResolvedValueOnce({ is_setup_completed: true });
    renderScreen(ProfileSetupScreen);
    openStagePicker();
    fireEvent.press(screen.getByText(chosen.name));
    typeIn("الصف الدراسي", "الصف التجريبي");
    press("academic-submit");
    await waitFor(() => expect(mockNavigation.replace).toHaveBeenCalledWith("SubjectsSelection"));
    expect(mockSetup).toHaveBeenCalledWith(
      expect.objectContaining({ education_stage: chosen.id, grade_level: "الصف التجريبي" }),
    );
  });

  test.each([
    ["الطب البشري", "السنة الثانية", 12, "2"],
    ["الطب البشري", "السنة الثالثة", 13, "3"],
    ["الصيدلة", "السنة الثانية", 22, "2"],
    ["طب الأسنان", "السنة الأولى", 31, "1"],
  ] as const)(
    "%s + %s maps to the faculty stage and grade level through studentType.ts",
    async (facultyLabel, yearLabel, stageId, gradeLevel) => {
      mockSetup.mockResolvedValueOnce({ is_setup_completed: true });
      renderScreen(ProfileSetupScreen);

      fireEvent.press(screen.getByText(facultyLabel));
      expect(screen.queryByTestId("academic-stage")).toBeNull();
      expect(screen.queryByLabelText("الصف الدراسي")).toBeNull();
      // Every study year the server defines for this faculty is offered, labelled in Arabic.
      fireEvent.press(screen.getByText(yearLabel));
      press("academic-submit");

      await waitFor(() => expect(mockNavigation.replace).toHaveBeenCalledWith("SubjectsSelection"));
      expect(mockSetup).toHaveBeenCalledWith(
        expect.objectContaining({ education_stage: stageId, grade_level: gradeLevel }),
      );
    },
  );

  test("switching from a faculty back to school restores the full school stage list", () => {
    renderScreen(ProfileSetupScreen);
    fireEvent.press(screen.getByText("الطب البشري"));
    fireEvent.press(screen.getByText("مدرسي"));
    openStagePicker();
    for (const item of mockSchoolStages) {
      expect(screen.getByText(item.name)).toBeTruthy();
    }
    expect(screen.queryByText("الطب البشري - السنة الأولى")).toBeNull();
  });
});

describe("EditProfileScreen with the release stages", () => {
  const schoolProfile: Partial<StudentProfile> = {
    education_stage: 1,
    grade_level: "بكالوريا",
    faculty: "",
    study_year: null,
    is_setup_completed: true,
  };

  beforeEach(() => {
    mockAuthState.user = { full_name: "طالب تجريبي", phone_number: "" };
    mockUpdateUser.mockResolvedValue({});
    mockUpdateProfile.mockResolvedValue({});
  });

  test("reopens the independent curriculum without editing a stored major", async () => {
    mockAuthState.studentProfile = { ...schoolProfile, specialization: "Medicine", independent_curriculum: "Physics" };
    renderScreen(EditProfileScreen);
    expect(screen.getByDisplayValue("Physics")).toBeTruthy();
    typeIn("المنهج أو المجال المستقل", "Algebra");
    save();
    await waitFor(() => expect(mockUpdateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ independent_curriculum: "Algebra", specialization: undefined }),
    ));
  });

  test("a school student sees all school stages and keeps the chosen one in the payload", async () => {
    mockAuthState.studentProfile = schoolProfile;
    renderScreen(EditProfileScreen);

    // EditProfile's select field is labelled rather than testID-tagged.
    fireEvent.press(screen.getByLabelText("المرحلة الدراسية"));
    for (const item of mockSchoolStages) {
      // The current value ("بكالوريا") also appears in the select field, so every school stage must appear at least once.
      expect(screen.getAllByText(item.name).length).toBeGreaterThan(0);
    }
    fireEvent.press(screen.getByText("المتوسطة"));
    save();

    await waitFor(() => expect(mockNavigation.goBack).toHaveBeenCalled());
    expect(mockUpdateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ education_stage: 3, grade_level: "بكالوريا" }),
    );
  });

  test("a faculty student's saved year is pre-selected and saved as its stage", async () => {
    mockAuthState.studentProfile = {
      ...schoolProfile,
      education_stage: 22,
      grade_level: "2",
      faculty: "pharmacy",
      study_year: 2,
    };
    renderScreen(EditProfileScreen);

    expect(screen.queryByTestId("academic-stage")).toBeNull();
    expect(screen.queryByLabelText("الصف الدراسي")).toBeNull();
    expect(screen.getByText("السنة الأولى")).toBeTruthy();
    expect(screen.getByRole("button", { name: "السنة الثانية", selected: true })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "السنة الأولى", selected: true })).toBeNull();
    save();

    await waitFor(() => expect(mockNavigation.goBack).toHaveBeenCalled());
    expect(mockUpdateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ education_stage: 22, grade_level: "2" }),
    );
  });

  test("changing a pharmacy student to dentistry year one saves the dentistry stage", async () => {
    mockAuthState.studentProfile = {
      ...schoolProfile,
      education_stage: 22,
      grade_level: "2",
      faculty: "pharmacy",
      study_year: 2,
    };
    renderScreen(EditProfileScreen);

    fireEvent.press(screen.getByText("طب الأسنان"));
    fireEvent.press(screen.getByText("السنة الأولى"));
    save();

    await waitFor(() => expect(mockNavigation.goBack).toHaveBeenCalled());
    expect(mockUpdateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ education_stage: 31, grade_level: "1" }),
    );
  });

  test("switching a faculty student to school lets them pick any school stage", async () => {
    mockAuthState.studentProfile = {
      ...schoolProfile,
      education_stage: 21,
      grade_level: "1",
      faculty: "pharmacy",
      study_year: 1,
    };
    renderScreen(EditProfileScreen);

    fireEvent.press(screen.getByText("مدرسي"));
    fireEvent.press(screen.getByLabelText("المرحلة الدراسية"));
    for (const item of mockSchoolStages) {
      expect(screen.getByText(item.name)).toBeTruthy();
    }
    expect(screen.queryByText("الصيدلة - السنة الأولى")).toBeNull();
    fireEvent.press(screen.getByText("الجامعة"));
    typeIn("الصف الدراسي", "السنة الأولى");
    save();

    await waitFor(() => expect(mockNavigation.goBack).toHaveBeenCalled());
    expect(mockUpdateProfile).toHaveBeenCalledWith(
      expect.objectContaining({ education_stage: 5, grade_level: "السنة الأولى" }),
    );
  });
});
