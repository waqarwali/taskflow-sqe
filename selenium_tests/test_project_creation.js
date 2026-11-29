const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

async function testProjectCreation() {
    const driver = await new Builder().forBrowser("chrome").build();

    const projectName = "Selenium Test Project " + Date.now();

    try {
        await driver.get("http://127.0.0.1:5000/login");

        await driver.findElement(By.name("email")).sendKeys("charan@taskflow.com");
        await driver.findElement(By.name("password")).sendKeys("user123");
        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/dashboard"), 10000);

        await driver.findElement(By.linkText("+ New Project")).click();

        await driver.findElement(By.name("name")).sendKeys(projectName);
        await driver.findElement(By.name("description"))
            .sendKeys("Created through Selenium automation.");

        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/projects/"), 10000);

        const pageText = await driver.findElement(By.tagName("body")).getText();

        assert.ok(
            pageText.includes(projectName),
            "Created project name was not found on the detail page."
        );

        console.log("PASS: New project was created successfully.");

    } catch (error) {
        console.log("FAIL:", error.message);
        throw error;
    } finally {
        await driver.quit();
    }
}

testProjectCreation();
