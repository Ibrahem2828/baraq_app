import { clearLocalSession } from "../../services/auth/sessionCleanup";
import { normalizeApiError, type NormalizedApiError } from "../../services/api/errorNormalizer";
import { isAccountDeletionContractComplete } from "./config";
import type { AccountDeleteRequest, AccountDeleteSuccess, AccountDeletionAdapter } from "./types";

export const unavailableAccountDeletionAdapter: AccountDeletionAdapter = {
  async deleteAccount(): Promise<AccountDeleteSuccess> {
    throw {
      code: "UNKNOWN",
      message: "حذف الحساب غير متاح في هذا الإصدار حتى يكتمل عقد الخادم.",
    } satisfies NormalizedApiError;
  },
};

export const executeAccountDeletion = async (
  adapter: AccountDeletionAdapter,
  request: AccountDeleteRequest,
  cleanup: () => Promise<void> = clearLocalSession,
): Promise<AccountDeleteSuccess> => {
  if (!isAccountDeletionContractComplete && adapter === unavailableAccountDeletionAdapter) {
    return adapter.deleteAccount(request);
  }

  try {
    const response = await adapter.deleteAccount(request);
    await cleanup();
    return response;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const accountDeletionErrorMessage = (error: NormalizedApiError): string => {
  if (error.code === "VALIDATION") return error.message;
  if (error.code === "UNAUTHORIZED") return "انتهت الجلسة. سجّل الدخول ثم أعد المحاولة.";
  if (error.code === "FORBIDDEN") return "تعذر التحقق من هويتك أو لا تملك صلاحية الحذف.";
  if (error.code === "CONFLICT") return "لا يمكن حذف الحساب في حالته الحالية. راجع الاشتراك أو الدعم.";
  if (error.code === "RATE_LIMIT") return "محاولات كثيرة. انتظر قليلًا قبل إعادة المحاولة.";
  if (error.code === "SERVER") return "تعذر حذف الحساب بسبب خطأ في الخادم. لم تُمسح جلستك.";
  return error.message;
};
