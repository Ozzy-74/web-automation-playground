import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
    testDir: ".",
    reporter: [["html", { outputFolder: "ScreenRecordings", open: "never" }]],
    use: {
        screenshot: "on",
        video: "on",
        viewport: { width: 1920, height: 1080 },
    },
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"], headless: false },
        },
    ],
})
