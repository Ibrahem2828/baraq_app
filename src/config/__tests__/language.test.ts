import * as SecureStore from "expo-secure-store";
import * as Updates from "expo-updates";
import { DevSettings, I18nManager } from "react-native";
import { useLanguage, loadLanguage, saveLanguage } from "../../store/language";
import { ui } from "../language";
import { getWritingDirection } from "../rtl";

jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn() }));
jest.mock("expo-updates", () => ({ reloadAsync: jest.fn() }));
jest.mock("react-native/Libraries/Utilities/DevSettings", () => ({ __esModule: true, default: { reload: jest.fn() } }));

test("saved English restores LTR and invalid preferences fall back to Arabic", async () => {
  const force = jest.spyOn(I18nManager, "forceRTL").mockImplementation(() => undefined);
  jest.spyOn(I18nManager, "allowRTL").mockImplementation(() => undefined);
  try {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce("en").mockResolvedValueOnce("unknown");
    await loadLanguage();
    expect(getWritingDirection()).toBe("ltr");
    expect(ui("إعادة المحاولة")).toBe("Retry");
    expect(force).toHaveBeenCalledWith(false);
    await loadLanguage();
    expect(getWritingDirection()).toBe("rtl");
    expect(force).toHaveBeenLastCalledWith(true);
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error("storage"));
    await expect(saveLanguage("en")).rejects.toThrow("storage");
    expect(useLanguage.getState().language).toBe("ar");
  } finally {
    jest.restoreAllMocks();
  }
});

describe("saving a language", () => {
  const nativeDirection = Object.getOwnPropertyDescriptor(I18nManager, "isRTL");

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(I18nManager, "forceRTL").mockImplementation(() => undefined);
    jest.spyOn(I18nManager, "allowRTL").mockImplementation(() => undefined);
    jest.mocked(SecureStore.setItemAsync).mockResolvedValue();
    jest.mocked(Updates.reloadAsync).mockResolvedValue();
  });

  afterEach(() => {
    if (nativeDirection) Object.defineProperty(I18nManager, "isRTL", nativeDirection);
    jest.restoreAllMocks();
  });

  it("reloads after persisting a change in native direction", async () => {
    Object.defineProperty(I18nManager, "isRTL", { configurable: true, value: true });
    await expect(saveLanguage("en")).resolves.toEqual({ restartRequired: false });
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("baraq.language", "en");
    expect(I18nManager.forceRTL).toHaveBeenCalledWith(false);
    expect(Updates.reloadAsync).toHaveBeenCalledTimes(1);
    expect(jest.mocked(SecureStore.setItemAsync).mock.invocationCallOrder[0]).toBeLessThan(
      jest.mocked(Updates.reloadAsync).mock.invocationCallOrder[0],
    );
  });

  it("does not reload when the native direction already matches", async () => {
    Object.defineProperty(I18nManager, "isRTL", { configurable: true, value: false });
    await expect(saveLanguage("en")).resolves.toEqual({ restartRequired: false });
    expect(Updates.reloadAsync).not.toHaveBeenCalled();
  });

  it("uses the developer reload fallback when updates cannot reload", async () => {
    Object.defineProperty(I18nManager, "isRTL", { configurable: true, value: true });
    jest.mocked(Updates.reloadAsync).mockRejectedValueOnce(new Error("unavailable"));
    const reload = jest.spyOn(DevSettings, "reload").mockImplementation(() => undefined);
    await expect(saveLanguage("en")).resolves.toEqual({ restartRequired: false });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("retains the saved preference and requests a manual restart if reloads fail", async () => {
    Object.defineProperty(I18nManager, "isRTL", { configurable: true, value: true });
    jest.mocked(Updates.reloadAsync).mockRejectedValueOnce(new Error("unavailable"));
    jest.spyOn(DevSettings, "reload").mockImplementation(() => { throw new Error("unavailable"); });
    await expect(saveLanguage("en")).resolves.toEqual({ restartRequired: true });
    expect(useLanguage.getState().language).toBe("en");
  });
});
