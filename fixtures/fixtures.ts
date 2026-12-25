import { test as base, expect } from "@playwright/test"
import dotenv from "dotenv"
import path from "path"
import { VercelHomePage } from "../pages/Home"

dotenv.config({ path: path.resolve(__dirname, "../.env") })

type Fixtures = {
    vercelHomePage: VercelHomePage
}

export const test = base.extend<Fixtures>({
    vercelHomePage: async ({ page }, use) => {
        const url = process.env.URL
        if (!url) {
            throw new Error("URL is not set in Automate Actions/.env")
        }

        await page.goto(url)
        await use(new VercelHomePage(page))
    }
})

export { expect }
