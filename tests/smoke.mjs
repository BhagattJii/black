import { chromium } from "@playwright/test"

const BASE = process.env.BASE_URL || "http://localhost:5173"
const errors = []
let n = 0
const step = (message) => console.log(`  ${++n}. ${message}`)

const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--js-flags=--jitless",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
})
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  permissions: ["microphone"],
})
const page = await context.newPage()

page.on("response", (response) => {
  if (response.status() >= 400) console.log(`  HTTP ${response.status()} ${response.url()}`)
})
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`))
page.on("console", (message) => {
  if (message.type() !== "error") return
  const text = message.text()
  if (text.includes("fonts.googleapis") || text.includes("net::ERR_")) return
  errors.push(`console: ${text}`)
})

try {
  await page.goto(BASE, { waitUntil: "networkidle" })
  await page.getByLabel("Tumhara naam?").fill("Rohan")
  step("setup: name entered")

  await page.getByRole("button", { name: "Continue" }).click()
  await page.getByText("A-B-C-D").click()
  await page.getByRole("button", { name: "Continue" }).click()
  await page.getByText("Friendly", { exact: true }).click()
  await page.getByRole("button", { name: /Start talking/ }).click()
  step("setup: 3 steps completed")

  await page.getByText("Vajrak · Voice companion").waitFor()
  step("studio: screen loaded")

  await page.getByRole("button", { name: /Explain meaning/ }).click()
  await page.getByText(/deadline/).first().waitFor()
  await page.getByText(/means the last date/).first().waitFor()
  step("studio: meaning helper replied")

  await page.getByRole("button", { name: /Correct me/ }).click()
  await page.getByText("Better:").first().waitFor()
  step("studio: correction helper replied")

  await page.getByRole("button", { name: /Notebook/ }).click()
  await page.getByText("Yesterday I go").first().waitFor()
  step("notebook: mistake auto-saved")

  await page.getByRole("tab", { name: "Saved words" }).click()
  await page.getByText("deadline").first().waitFor()
  step("notebook: word auto-saved")

  await page.getByRole("button", { name: /Settings/ }).click()
  await page.getByText("App updates").waitFor()
  step("settings: self-update section present")

  const darkBefore = await page.evaluate(() => document.documentElement.classList.contains("dark"))
  await page.getByRole("switch").click()
  const darkAfter = await page.evaluate(() => document.documentElement.classList.contains("dark"))
  if (darkBefore === darkAfter) throw new Error("theme switch did not toggle")
  await page.getByRole("switch").click()
  step("settings: theme switch toggled")

  await page.getByRole("button", { name: /Studio/ }).click()
  await page.getByRole("button", { name: "Start microphone" }).click()
  await page.waitForTimeout(2600)
  const you = await page.getByText("YOU", { exact: true }).count()
  if (you === 0) throw new Error("mic did not produce a transcript")
  step("studio: mic button captured a turn")

  if (errors.length) {
    console.error("\nRuntime errors found:")
    for (const error of errors) console.error(`  - ${error}`)
    throw new Error(`${errors.length} runtime error(s)`)
  }
  console.log("\nAll smoke checks passed — no runtime errors.")
} catch (error) {
  console.error(`\nSmoke test FAILED: ${error.message}`)
  process.exitCode = 1
} finally {
  await browser.close()
}
