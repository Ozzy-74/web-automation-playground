import { expect, Page } from "@playwright/test"
import { fakerData } from "../faker"
import path from "node:path"
import * as fs from "node:fs"

export class VercelHomePage {

    constructor(private page: Page) {}

    async dataEntryForm() {
        const name = fakerData.getFullName()
        const email = fakerData.getEmail(name)
        const phoneNumber = fakerData.getPhone()
        const address = fakerData.getAddress()

        const fullNameBox = this.page.getByPlaceholder('John Doe')
        await fullNameBox.fill(name)

        const emailBox = this.page.getByRole('textbox', { name: "Email" })
        await emailBox.fill(email)

        const phoneNumberBox = this.page.getByRole('textbox', { name: "Phone" })
        await phoneNumberBox.fill(phoneNumber)

        const addressBox = this.page.getByRole('textbox', { name: "Address" })
        await addressBox.fill(address)

        const genderSelect = this.page.locator("//input[@id='male']")
        await genderSelect.click()

    }

    async DateSelector(date: string) {
        const datesLocator = this.page.getByLabel(date, { exact: true })
        await datesLocator.check()

    }

    async countryDropDown(country: string) {
        const countryDd = this.page.locator("#country")
        await countryDd.selectOption({ label: country })
    }

    async multiSelectDropDown(values: string[]) {
        for (const value of values) {
            await this.page.getByText(value, { exact: true }).click({ modifiers: ["Control"] })
        }
    }

    async fruitSelect(fruit: string) {
        const selectFruit = await this.page.locator("#sorted").selectOption({ label: fruit })
    }

    async submitButton() {
        const submitBtn = this.page.getByRole('button', { name: " Submit" })
        await submitBtn.click()
    }

    async clearForm() {
        await this.page.getByPlaceholder('John Doe').clear()
        await this.page.locator("//input[@id='email']").clear()
    }

    async validateFullNameError() {
        await expect(this.page.getByText('Full name is required.', { exact: true })).toBeVisible();
    }

    async validateEmailError() {
        await expect(this.page.getByText('Email is required.', { exact: true })).toBeVisible();
    }


    async infiniteScroll(item: string) {
        const dropdown = this.page.locator('#scrollable')
        for (let i = 0; i < 30; i++) {

            const itemFound = await dropdown.getByRole('option', { name: item, exact: true }).count();

            if (itemFound > 0) {
                await dropdown.getByRole('option', { name: item, exact: true }).click()
                break;
            }

            await dropdown.evaluate((select: HTMLSelectElement) => {
                select.scrollTop = select.scrollHeight;
            });

            await this.page.waitForTimeout(100);


        }

    }

    async datePickerWithNavigation(page: Page, expectedYear: string, expectedMonth: string, expectedDate: string, isFuture: boolean) {
        const datepickerBox = this.page.getByPlaceholder("mm/dd/yyyy")
        await datepickerBox.click()

        for (let i = 0; i < 24; i++) {

            const currentMonth = await this.page.locator(".ui-datepicker-month").innerText()
            const currentYear = await this.page.locator(".ui-datepicker-year").innerText()


            if (expectedMonth === currentMonth && expectedYear === currentYear) {
                const dayLocator = this.page.locator(".ui-datepicker-calendar td").getByText(expectedDate, { exact: true })
                await dayLocator.click()

                return;
            }

            if (isFuture) {
                await this.page.locator("//a[@title='Next']").click()
            }
            else {
                await this.page.locator("//a[@title='Prev']").click()
            }
        }

        throw new Error(`Unable to find ${expectedMonth} ${expectedYear}`)

    }

    async datePickerWithSelect(page: Page, expectedMonth: string, expectedYear: string, expectedDate: string, isFuture: boolean) {
        const dateBox = this.page.getByPlaceholder("dd/mm/yyyy");
        await dateBox.click();

        await this.page.locator(".ui-datepicker-month").selectOption({ label: expectedMonth });
        await this.page.locator(".ui-datepicker-year").selectOption(expectedYear);

        const dateSelector = this.page.locator(".ui-datepicker-calendar td:not(.ui-datepicker-other-month)").getByText(expectedDate, { exact: true });

        await dateSelector.click();
    }

    async  selectDateRange(page: Page,startDate: string,endDate: string) {

    const startDateInput = page.locator('#start-date');
    const endDateInput = page.locator('#end-date');

    await startDateInput.fill(startDate);

    await endDateInput.fill(endDate);


    await expect(startDateInput).toHaveValue(startDate);
    await expect(endDateInput).toHaveValue(endDate);

    const dateRangeSection = page.getByText('Date Range Selector').locator('..');

    await dateRangeSection.getByRole('button', { name: 'Submit' }).click();
    }

    async staticWebTable(){
        const table = this.page.locator("table").first()
        const headers = table.locator("tr th")
        const rows = table.locator("tbody tr")

        const rowCount = await rows.count()

        const tableData:string[][]=[]

        for(let i=0; i<rowCount; i++){
            const data = await rows.nth(i).locator("td").allInnerTexts()
            tableData.push(data)
        }
        console.table(tableData)

        const productData=[];

        for(let i=0; i<tableData.length;i++){
            productData.push(tableData[i][0])
        }

        console.log("Products",productData)

        return { productData, tableData, rowCount }
    
    }

    async TableCRUD(name:string, role:string){
        const table = this.page.locator("#dynamicTable")
        const rows =  table.locator("tbody tr")

        console.table(await rows.allInnerTexts());

        const nameBox = await this.page.getByPlaceholder("Name",{exact:true}).fill(name)
        const roleBox = await this.page.getByPlaceholder("Role",{exact:true}).fill(role)
        const addBtn = this.page.locator('//button[@onclick="addRow()"]')
        await addBtn.click()

        const rowCounts = await rows.count()
        console.log("Row count",rowCounts)

        const DataOnTable:string[][]=[]

        for(const row of await rows.all()){
            const data = await row.locator('td').allInnerTexts()
            DataOnTable.push(data)
        }

        console.table(DataOnTable)

        const searchItem = this.page.getByPlaceholder("Search table...",{exact:true})
        await searchItem.fill(name)
        

        return {table,rows,rowCounts,DataOnTable,searchItem}

    }

    async DynamicTable(){
        const table = this.page.locator("#taskTable")
        const headers = await table.locator("thead th").allInnerTexts()
        const rows = table.locator("tbody tr")

        const rowData:string[][]=[];

        for(const row of await rows.all()){
            const rData = await row.locator("td").allInnerTexts()
            rowData.push(rData)
        }

        const tableData = rowData.map(row => {
            return Object.fromEntries(
                headers.map((header, index) => [header, row[index]])
            );
        });

        console.table(tableData) 

        return { headers, rowData, tableData };
    }

    async simpleAlert(){
        this.page.once('dialog',async dialog =>{
            expect(dialog.type()).toBe("alert")
            console.log("Alert message",dialog.message())
            await dialog.accept()
        })

        await this.page.getByRole('button', { name: "Simple", exact: true }).click()

    }

    async confirmAlert(accept:boolean=true){
        this.page.once("dialog",async dialog=>{
            expect(dialog.type()).toBe("confirm")
            console.log("Confirm message",dialog.message())

            if(accept){
                await dialog.accept()
            }
            else{
                await dialog.dismiss()
            }
        })

        await this.page.getByRole('button',{name:"Confirm",exact:true}).click()

    }

    async promptAlert(name:string, accept:boolean=true){
        this.page.once("dialog", async dialog =>{
            expect(dialog.type()).toBe('prompt')
            console.log("Prompt message", dialog.message())

            if(accept){
                await dialog.accept(name)
            }
            else{
               await dialog.dismiss()
            }
        })

        await this.page.getByRole('button',{name:"Prompt",exact:true}).click()
    }

    async popup(){
        await this.page.locator("#PopUp").click()

        const popup = this.page.locator(".popup-card").first()

        await expect(popup.getByRole('link',{name:"No, maybe next time",exact:true})).toBeVisible()

    }

    async acceptPopup(){
        const popup = this.page.locator(".popup-card").first()

        await popup.getByRole('button',{name:"Yes",exact:true}).click()

        await expect(popup).toBeHidden()
    }

    async dismissPopup() {
     await this.page.locator("#PopUp").click()

    const popup = this.page.locator(".popup-card").first()

    await popup.getByText("No, maybe next time").click();

    await expect(popup).toBeHidden();
    }

    async newTab(){
        const [newPage] = await Promise.all([this.page.waitForEvent("popup"),this.page.getByRole('button',{name:"New Tab",exact:true}).click()])
        await newPage.waitForLoadState()
        return newPage;
    }

    async newWindow(){
        const [newWindow] = await Promise.all([this.page.context().waitForEvent("page"),this.page.getByRole('button',{name:"New Window",exact:true}).click()])

        await newWindow.waitForLoadState("domcontentloaded")

        return newWindow;
    }

    async toggleButton(){
        const toggle = this.page.locator("#toggleBtn")

        await expect(toggle).toHaveText("Start")
        await toggle.hover()
        await toggle.dblclick()
        console.log("Clicked")

        await expect(toggle).toHaveText("Stop")
        await toggle.click()
        await expect(toggle).toHaveText("Start")
    }

    async rightClick(option:string){
    
        const rightClick = this.page.locator("#rightClickBtn")
        const contextOptions = this.page.locator("#customContextMenu")
        await rightClick.click({ button: "right" })

         this.page.once("dialog",async dialog =>{
            expect(dialog.type()).toBe("alert")
            console.log("Prompt message",dialog.message())
            expect(dialog.message()).toBe(`Selected: ${option}`);
            await dialog.accept()
        
        })
        
        await contextOptions.getByText(option,{exact:true}).click()
      
    }

    async fileUpload(){
        const chooseFile = this.page.locator("#singleFileInput")
        const file = path.resolve(__dirname, "../test data/1.jpeg")
        await chooseFile.setInputFiles(file)
        const uploadBtn = await this.page.getByRole('button',{name:"Upload Single File",exact:true}).click()
    }

    async multipleUpload(){
        const chooseFile = this.page.locator("#multipleFilesInput")
        const files = [path.resolve(__dirname, "../test data/1.jpeg"),
                       path.resolve(__dirname, "../test data/2.jpeg"),
                       path.resolve(__dirname, "../test data/3.jpeg")   
        ]

        await chooseFile.setInputFiles(files)
        const uploadBtn = await this.page.getByRole('button',{name:"Upload Multiple Files",exact:true}).click()
    }

    async fileDownload(){
        const [download] = await Promise.all([this.page.waitForEvent("download"),this.page.locator("//button[@onclick='downloadFile()']").click()])

        expect (download.suggestedFilename()).toBe("sample.txt")
        await download.saveAs(path.resolve(__dirname, "../test data/sample.txt"))
        const fileExist = fs.existsSync(path.resolve(__dirname, "../test data/sample.txt"))
        expect(fileExist).toBeTruthy()
    }

    async openPdf(){
        const[pdfPage] = await Promise.all([this.page.context().waitForEvent("page"),await this.page.getByRole('button',{name:"Open PDF",exact:true}).click()])

          await pdfPage.waitForLoadState();

       return pdfPage;

    }

    async toolTip(){
       const tooltip =  this.page.locator('span[title="This is a tooltip"]')
       await tooltip.hover()

       return tooltip;

    }

    async handleShadowDOM(){
        const mobile = this.page.locator("#shadow_host .info")
        const nestedShadowHost = this.page.locator("#nested_shadow_host")
        const laptop = nestedShadowHost.getByText("Laptops",{exact:true})
        const blogLink = this.page.locator("#shadow_host a[href='https://www.pavantestingtools.com/']")
        const textInput = this.page.locator("#shadow_host input[type='text']")
        const checkBox = this.page.locator("#shadow_host input[type='checkbox']")
        const chooseFile = this.page.locator("#shadow_host input[type='file']")
        const youtube = this.page.getByRole('link',{name:"Youtube",exact:true})

        return{mobile,nestedShadowHost,laptop,blogLink,textInput,checkBox,chooseFile,youtube}
    }

    async clickBlog(){
        const blogLink = this.page.locator("#shadow_host a[href='https://www.pavantestingtools.com/']")
        await Promise.all([this.page.waitForURL("https://www.pavantestingtools.com/"),blogLink.click()])
        await this.page.waitForLoadState("domcontentloaded")
        
        await this.page.screenshot({path: "K:\\Testleaf-working\\Automate Actions\\screenshots\\blogPage.png",
        fullPage: true 
        })

        return this.page
    }

    async clickYouTube(){
        const youtubeLink = this.page.getByRole('link',{name:"Youtube",exact:true})
        await Promise.all([this.page.waitForURL("https://www.youtube.com/@sdetpavan/videos"),youtubeLink.click()])
        await this.page.screenshot({path: "K:\\Testleaf-working\\Automate Actions\\screenshots\\YoutubeChannel.png",
        clip:{x: 0, y: 1, width: 1143, height: 775}
        })

        return this.page
    }

    async handleSVG(){
        const basicShapes = this.page.locator(".svg-group").nth(0).locator("svg")
        const barChart = this.page.locator(".svg-section").nth(1).locator("svg")

        const circle = basicShapes.locator("circle.shape")
        const rectangle = basicShapes.locator("#rect-shape")
        const triangle = basicShapes.locator("polygon.shape")
        const ellipse = basicShapes.locator("ellipse.shape")
        const line = basicShapes.locator('line[stroke="DodgerBlue"]')

        const xLine = barChart.locator('line[stroke="#94a3b8"]').nth(0);
        const yLine = barChart.locator('line[stroke="#94a3b8"]').nth(1);
        const bars = barChart.locator("rect");
        const labels = barChart.locator("text");

        return {basicShapes,barChart,circle,rectangle,triangle,ellipse,line,xLine,yLine,bars,labels} 
    }

    async verifyHoverAndDoubleClick(){
        const hoverBtn = this.page.getByRole('button',{name:"Hover me",exact:true})

        const beforeHover = await hoverBtn.getAttribute("style")
        await hoverBtn.hover()

        const afterHover = await hoverBtn.getAttribute("style")

        const input1 = this.page.locator("#field1")
        const input2 = this.page.locator("#field2");

        const copyTextBtn = this.page.getByRole('button',{name:"Copy Text",exact:true})

        return{beforeHover,afterHover,input1,input2,copyTextBtn}

    }
    
    async DragAndDrop(){
        const dragMeBtn = this.page.locator('//div[contains(text(),"Drag me")]')
        const dropZone = this.page.locator('//div[contains(text(),"Drop zone")]')

        this.page.once("dialog", async dialog=>{
            expect(dialog.type()).toBe("alert")
            await dialog.accept()
        })
        await dragMeBtn.dragTo(dropZone)
    }

    async sliderControl(value:number, minValue:number, maxValue:number){
        const slider = this.page.locator("#priceSlider")
        await slider.focus()
        await slider.press("Home")

        for(let i=0; i<value;i++){
            await slider.press("ArrowRight")
        }

        const minHandle = this.page.locator('#slider-range .ui-slider-handle').nth(0);
        const maxHandle = this.page.locator('#slider-range .ui-slider-handle').nth(1);

        await minHandle.focus();
        await this.page.keyboard.press('Home');

        
        for (let i = 0; i < minValue; i++) {
        await this.page.keyboard.press('ArrowRight');
        }

        await maxHandle.focus();
        for (let i = 0; i < maxValue; i++) {
        await this.page.keyboard.press('ArrowLeft');
        }
    
    
    
    
    }

    async iFrame(text:string){
        const outerFrame = this.page.frameLocator("iframe[srcdoc*='Outer frame']")
        const innerFrame = outerFrame.frameLocator("iframe")
        const innerInput = innerFrame.locator("#innerInput")
        await innerInput.fill(text)

        return {innerInput};
    }

    async iFrameExternal(){
        const outerFrame = this.page.frameLocator('iframe[src="https://playwright.dev/"]')

        const toggleNavigate = outerFrame.locator('//button[@aria-label="Toggle navigation bar"]')
        await toggleNavigate.click()
        
        const docs = outerFrame.getByRole('link',{name:"Testing documentation",exact:true})
        const mcp = outerFrame.getByRole('link',{name:"MCP documentation",exact:true})

        return{docs,mcp}
    }

}