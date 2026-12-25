import { test } from "../fixtures/fixtures"
import { Page, expect } from "@playwright/test"
import path from "node:path"
import { VercelHomePage } from "../pages/Home"

test.describe("Vercel app UI actions", () => {
    test("UI ACTIONS", async ({ page, vercelHomePage }) => {

        // Accept the row deletion confirmation.
        page.once('dialog', async (dialog) => {
           expect(dialog.message()).toBe("Delete row?")
           await dialog.accept()
        })
        
        // Fill the form and verify its fields and selected date.
        await vercelHomePage.dataEntryForm()
        await vercelHomePage.DateSelector("Tue")

        await expect(page.getByPlaceholder('John Doe')).not.toHaveValue("")
        await expect(page.getByRole('textbox', { name: "Email" })).not.toHaveValue("")
        await expect(page.getByRole('textbox', { name: "Phone" })).not.toHaveValue("")
        await expect(page.getByRole('textbox', { name: "Address" })).not.toHaveValue("")
        await expect(page.locator("//input[@id='male']")).toBeChecked()
        await expect(page.getByLabel("Tue", { exact: true })).toBeChecked()

        // Select dropdown values and a deeply scrolled option.
        await vercelHomePage.countryDropDown("India")
        await vercelHomePage.multiSelectDropDown(["Red", "Blue", "Yellow", "Green"])
        //await expect(page.locator("#colors option:checked")).toHaveText(["red", "blue", "yellow", "green"])

        await vercelHomePage.fruitSelect("Orange")
        await vercelHomePage.infiniteScroll("Item 128")
        await expect(page.locator('#scrollable option:checked')).toHaveText("Item 128")

        // Clear the form and verify required-field errors.
        await vercelHomePage.clearForm()
        await vercelHomePage.submitButton()
        await vercelHomePage.validateFullNameError()
        await vercelHomePage.validateEmailError()

        // Select dates using calendar navigation and dropdowns.
        await vercelHomePage.datePickerWithNavigation(page, "2026","December","6", false)
        await expect(page.getByPlaceholder("mm/dd/yyyy",{exact:true})).toHaveValue("12/06/2026")
        await vercelHomePage.datePickerWithNavigation(page,"2027","January","22",true)
        await expect(page.getByPlaceholder("mm/dd/yyyy",{exact:true})).toHaveValue("01/22/2027")

        await vercelHomePage.datePickerWithSelect(page, "Jan", "2027", "22", true)
        await expect(page.locator("#datepicker2")).toHaveValue("22/01/2027")


        // Select a date range and verify its duration.
        await vercelHomePage.selectDateRange(page,'2026-01-22','2027-01-22')
        await expect(page.locator("#result")).toHaveText("You selected a range of 365 days.")

        // Verify static table data, including product prices and stock status.
       const {productData, tableData, rowCount } = await vercelHomePage.staticWebTable()
       expect(rowCount).toBeGreaterThan(0)
       expect(tableData.length).toBeGreaterThan(0)
       expect(productData.length).toBeGreaterThan(0)
       expect(productData).toEqual(["Laptop","Mouse","Keyboard","Monitor"])

        for (const row of tableData) {

            if (row[3] === "0") {
                expect(row[4]).toContain("Out of Stock")
                console.log("logged out of stock")
            }
            if(row[0] === "Laptop"){
                expect(row[2]).toContain("$999")
                console.log("logged price")
            }
        }

        // Add, find, and delete a row in the table.
        const {table,rows,rowCounts,DataOnTable,searchItem} = await  vercelHomePage.TableCRUD("Krishna", "QA")

        const filteredData = await rows.allInnerTexts()
        
        const filteredRows = rows.filter({hasText:"Krishna"})
        await expect(filteredRows).toHaveCount(1)

        for(const row of DataOnTable){
        
            if(row[1] === "Krishna"){
                expect(row[2]).toContain("QA")
                const deleteBtn = rows.filter({ hasText: "Krishna" }).locator('//button[@onclick="deleteRow(this)"]');
                await deleteBtn.click()
                console.log("Deleted user");
            }
            
        }
        expect(rows).toHaveCount(2)
         
        // Compare live CPU data with the dynamic table before and after reload.
        const cpuLoad = await page.locator("//strong[@class='chrome-cpu']").innerText()
        const { headers, rowData, tableData: dynamicTableData } =await vercelHomePage.DynamicTable();
        const chromeRow = page.locator("#taskTable tbody tr").filter({ hasText: "Chrome" });
        await expect(chromeRow).toContainText(cpuLoad);
        await page.reload()
        await vercelHomePage.DynamicTable()

        // Handle simple, confirm, and prompt dialogs.
        await vercelHomePage.simpleAlert()
        await vercelHomePage.confirmAlert(true)
        await vercelHomePage.confirmAlert(false)
        await vercelHomePage.promptAlert("Krishna",true)
        await vercelHomePage.promptAlert("krishna",false)

        // Open and close popup windows.
        await vercelHomePage.popup();
        await vercelHomePage.acceptPopup()
        await vercelHomePage.dismissPopup()

        // Verify a new tab and a separate browser window.
        const newPage = await vercelHomePage.newTab()
        console.log("New page url:", await newPage.url())
        console.log("New page title:", await newPage.title())
        await expect(newPage.getByRole("link",{name:"Get started",exact:true})).toBeVisible()
        await newPage.close()

        const newWindow = await vercelHomePage.newWindow()
        console.log("New window url", newWindow.url())
        console.log("New window title",await newWindow.title())
        await newWindow.close()

        // Toggle a control and use the right-click menu.
        await vercelHomePage.toggleButton()

        await vercelHomePage.rightClick("Cut")

        // Upload one file and verify its metadata.
        await vercelHomePage.fileUpload()

        const afterFileUploadMessage =await page.locator("#singleFileStatus").allInnerTexts()
        expect(afterFileUploadMessage).toContain("Single file selected: 1.jpeg, Size: 16645 bytes, Type: image/jpeg")

        // Upload multiple files and verify their metadata.
        await vercelHomePage.multipleUpload()

        await expect(page.locator("#multipleFilesStatus")).toHaveText(
            /^Multiple files selected:\s*1\.jpeg, Size: 16645 bytes, Type: image\/jpeg\s*2\.jpeg, Size: 19171 bytes, Type: image\/jpeg\s*3\.jpeg, Size: 19919 bytes, Type: image\/jpeg$/,
        )
    
        // Download a file and verify the opened PDF.
        await vercelHomePage.fileDownload()
        const pdfPage = await vercelHomePage.openPdf();
        await expect(pdfPage).toHaveURL("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")
        const title = await pdfPage.title();
        console.log("PDF Title:", title); 
        await pdfPage.close();

        // Verify the tooltip is visible.
        const tooltip = await vercelHomePage.toolTip()
        await expect(tooltip).toBeVisible();

        
        // Verify content and controls inside the shadow DOM.
        const {mobile,nestedShadowHost,laptop,blogLink,textInput,checkBox,chooseFile,youtube} = await vercelHomePage.handleShadowDOM()
        
        await expect(mobile).toHaveText("Mobiles")
        await expect(laptop).toHaveText("Laptops")
        await expect(blogLink).toHaveText("Blog")
        await expect(blogLink).toHaveAttribute("href","https://www.pavantestingtools.com/")
        await textInput.fill("Playwright")
        await expect(textInput).toHaveValue("Playwright")
        await checkBox.check()
        await expect(checkBox).toBeChecked()
        await chooseFile.setInputFiles(path.resolve(__dirname, "../test data/1.jpeg"))
        await expect(chooseFile).toHaveValue(/1.jpeg/)
        await expect(youtube).toBeVisible()

        // Open external blog and YouTube links, then return to the app.
        const blogPageTab = await vercelHomePage.clickBlog()
        console.log("Blog page title", await blogPageTab.title())
        await page.goBack()
        await expect(youtube).toBeVisible()

        const appUrl = page.url()
        const youtubePage = await vercelHomePage.clickYouTube()
        console.log("Youtube title:", await youtubePage.title())
        await youtubePage.goBack()
        await expect(youtubePage).toHaveURL(appUrl)

        // Verify SVG shapes, lines, bars, and labels.
        const {circle,rectangle,triangle,ellipse,line,xLine,yLine,bars,labels} = await vercelHomePage.handleSVG()

        await expect(circle).toBeVisible()
        await expect(rectangle).toBeVisible()
        await expect(triangle).toBeVisible()
        await expect(ellipse).toBeVisible()
        await expect(line).toHaveCount(1)
        await expect(line).toHaveAttribute("stroke-width", "3")

        await expect(xLine).toHaveCount(1)
        await expect(yLine).toHaveCount(1)
        await expect(xLine).toHaveAttribute("stroke-width", "2")
        await expect(yLine).toHaveAttribute("stroke-width", "2")

        await expect(bars).toHaveCount(5)
        await expect(labels).toHaveText(["A", "B", "C", "D", "E"]);   
        
        // Verify hover styling and copy text with a double-click.
        const {beforeHover,afterHover,input1,input2,copyTextBtn} = await vercelHomePage.verifyHoverAndDoubleClick()

        console.log("Before hover style attribute:",beforeHover)
        console.log("After hover style attribute:",afterHover)

        expect(beforeHover).toBeNull()
        expect(afterHover).toContain("background: rgb(219, 234, 254)")

        expect(input1).toHaveValue("Hello World!")
        expect(input2).toBeEmpty()
        expect(copyTextBtn).toBeVisible()
        await copyTextBtn.dblclick()
        expect(input2).toHaveValue("Hello World!")
        await expect(page.locator('//p[@style="margin-top: 8px; font-size: 0.85rem; color: #64748b"]')).toBeVisible()

        // Drag an item into the drop zone.
        await vercelHomePage.DragAndDrop()

        // Set the range slider and verify the selected price range.
        await vercelHomePage.sliderControl(75,100,100)
        await expect(page.locator("#sliderVal")).toContainText("75")
        await expect(page.locator("#amount").first()).toHaveValue("$100 - $200")

        // Fill and verify the input inside a nested iframe.
        const {innerInput} = await vercelHomePage.iFrame("Hello everyone")
        await expect(innerInput).toHaveValue("Hello everyone")

        // Verify documentation links inside the external iframe.
        const {docs,mcp} = await vercelHomePage.iFrameExternal()
        await expect(docs).toBeVisible()
        await expect(mcp).toBeVisible()

        await page.close()

    })

})
