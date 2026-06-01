import { account } from "@/src/lib/appwrite";

let anonymousSessionPromise: Promise<void> | null = null;

function isSessionAlreadyActiveError(error: unknown) {
  const err = error as { code?: number; message?: string };
  const message = String(err?.message ?? "").toLowerCase();

  return (
    err?.code === 409 ||
    message.includes("already logged in") ||
    message.includes("user already logged in") ||
    message.includes("creation of a session is prohibited")
  );
}

export async function ensureAnonymousSession() {
  if (anonymousSessionPromise) {
    return anonymousSessionPromise;
  }

  anonymousSessionPromise = (async () => {
    try {
      const sessionList = await account.listSessions();
      if (sessionList?.total && sessionList.total > 0) {
        return;
      }
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err?.code !== 401 && err?.code !== 403) {
        throw error;
      }
      // Sem sessão ativa; criaremos uma anônima abaixo.
    }

    try {
      await account.createAnonymousSession();
    } catch (error: unknown) {
      if (isSessionAlreadyActiveError(error)) {
        return;
      }
      throw error;
    }
  })();

  try {
    await anonymousSessionPromise;
  } catch (error) {
    anonymousSessionPromise = null;
    throw error;
  }
}
