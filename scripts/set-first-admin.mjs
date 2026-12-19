/**
 * One-time bootstrap script to grant the first superAdmin claim.
 *
 * Usage:
 *   1. Download a service account key from Firebase Console
 *      (Project Settings → Service accounts → Generate new private key)
 *   2. Save it as serviceAccountKey.json in the project root (already gitignored)
 *   3. Run:  node scripts/set-first-admin.mjs
 *
 * After running, the user must sign out and sign back in for the claim to take effect.
 */

import { readFileSync } from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)

// Allow running from repo root without installing firebase-admin in the frontend
let admin
try {
  admin = require("firebase-admin")
} catch {
  console.error(
    "firebase-admin is not installed in the root project.\n" +
      "Install it temporarily:\n" +
      "  npm install firebase-admin\n" +
      "Or run from the functions folder after npm install."
  )
  process.exit(1)
}

const uid = process.argv[2] || "9uvNrAzabPeKkdtUDK5acyZFqhl2"

let serviceAccount
try {
  serviceAccount = JSON.parse(
    readFileSync(new URL("../serviceAccountKey.json", import.meta.url), "utf8")
  )
} catch {
  console.error(
    "Could not read serviceAccountKey.json.\n" +
      "Download it from Firebase Console → Project Settings → Service accounts → Generate new private key\n" +
      "and place it in the project root as serviceAccountKey.json"
  )
  process.exit(1)
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
})

admin
  .auth()
  .setCustomUserClaims(uid, { superAdmin: true })
  .then(() => {
    console.log(`✅ superAdmin claim set for UID: ${uid}`)
    console.log("Sign out and sign back in for the claim to take effect.")
    process.exit(0)
  })
  .catch((err) => {
    console.error("Failed to set claim:", err)
    process.exit(1)
  })
