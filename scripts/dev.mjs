import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { createInterface } from "node:readline"
import { stripVTControlCharacters } from "node:util"

const require = createRequire(import.meta.url)
const cli = join(dirname(require.resolve("vite/package.json")), "bin", "vite.js")
const args = process.argv.slice(2)
if (!args.some(arg => arg === "--open" || arg.startsWith("--open="))) args.push("--open")
const vite = spawn(process.execPath, [cli, ...args], {
  stdio: ["inherit", "inherit", "pipe"],
})

// Vite owns lock validation, including stale locks and reused process IDs.
const startupError = []
const errors = createInterface({ input: vite.stderr })
errors.on("line", (line) => {
  if (startupError.length || stripVTControlCharacters(line).includes("error when starting dev server:")) {
    startupError.push(line)
  } else {
    console.error(line)
  }
})

process.on("SIGTERM", () => vite.kill("SIGTERM"))
process.on("SIGINT", () => vite.kill("SIGINT"))
vite.on("error", (error) => {
  console.error(error.message)
  process.exitCode = 1
})
vite.on("close", async (code, signal) => {
  const message = stripVTControlCharacters(startupError.join("\n"))
  const duplicate = /Found another Vite dev process for this project at (https?:\/\/\S+) \(PID \d+\)/.exec(message)
  if (code && duplicate) {
    const url = duplicate[1]
    try {
      const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) })
      if (response.ok) {
        console.log("MonarchArena is already running at " + url)
        const command = process.platform === "win32" ? "rundll32.exe"
          : process.platform === "darwin" ? "open" : "xdg-open"
        const browserArgs = process.platform === "win32" ? ["url.dll,FileProtocolHandler", url] : [url]
        const browser = spawn(command, browserArgs, { stdio: "ignore", windowsHide: true })
        browser.on("error", () => console.warn("Could not open your browser. Open " + url))
        browser.on("exit", status => {
          if (status) console.warn("Could not open your browser. Open " + url)
        })
        browser.unref()
        return
      }
    } catch {
      // Keep Vite's diagnostic if the existing server is unreachable.
    }
  }
  if (startupError.length) console.error(startupError.join("\n"))
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1)
})
