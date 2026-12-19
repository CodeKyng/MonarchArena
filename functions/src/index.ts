import { initializeApp } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import { onCall, HttpsError } from "firebase-functions/v2/https"
import { setGlobalOptions } from "firebase-functions/v2"

initializeApp()
setGlobalOptions({ region: "us-central1" })

/**
 * Callable function: set or remove the superAdmin custom claim.
 *
 * Only an existing superAdmin can call this.
 *
 * Expected data:
 * {
 *   uid: string
 *   makeAdmin: boolean
 * }
 */
export const setSuperAdmin = onCall(async (request) => {
  // Only an existing superAdmin can manage admin claims
  if (!request.auth?.token?.superAdmin) {
    throw new HttpsError(
      "permission-denied",
      "Only superAdmins can manage admin claims."
    )
  }

  const { uid, makeAdmin } = request.data ?? {}

  if (!uid || typeof uid !== "string") {
    throw new HttpsError("invalid-argument", "A valid uid is required.")
  }

  if (typeof makeAdmin !== "boolean") {
    throw new HttpsError("invalid-argument", "makeAdmin must be true or false.")
  }

  // Prevent removing your own admin status by accident
  if (request.auth.uid === uid && makeAdmin === false) {
    throw new HttpsError(
      "failed-precondition",
      "You cannot remove your own superAdmin claim."
    )
  }

  try {
    await getAuth().setCustomUserClaims(uid, {
      superAdmin: makeAdmin ? true : null, // null removes the claim
    })

    return {
      success: true,
      message: makeAdmin
        ? `User ${uid} is now a superAdmin.`
        : `superAdmin claim removed from ${uid}.`,
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update claims."
    console.error("setSuperAdmin error:", err)
    throw new HttpsError("internal", message)
  }
})
