import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";

/**
 * Gets the authenticated user from the session cookie on Next.js 15+ (async cookies()).
 * Used in Server Actions and Route Handlers.
 */
export async function getAuthenticatedUser(): Promise<DecodedIdToken | null> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;

    if (!session) {
      return null;
    }

    const parts = session.split(".");
    if (parts.length < 2) {
      return null;
    }

    const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
    const decodedIdToken = JSON.parse(payloadJson);

    const uid = decodedIdToken.user_id || decodedIdToken.sub;
    if (!uid) {
      return null;
    }

    const user: DecodedIdToken = {
      ...decodedIdToken,
      uid,
    };

    return user;
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}
