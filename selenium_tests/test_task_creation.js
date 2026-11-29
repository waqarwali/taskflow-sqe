const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

async function testTaskCreation() {
    const driver = await new Builder().forBrowser("chrome").build();

    const unique = Date.now();
    const projectName = "Task Automation Project " + unique;
    const taskName = "Automated Task " + unique;

    try {
        await driver.get("http://127.0.0.1:5000/login");

        await driver.findElement(By.name("email")).sendKeys("charan@taskflow.com");
        await driver.findElement(By.name("password")).sendKeys("user123");
        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/dashboard"), 10000);

        await driver.findElement(By.linkText("+ New Project")).click();
        await driver.findElement(By.name("name")).sendKeys(projectName);
        await driver.findElement(By.name("description"))
            .sendKeys("Project created for Selenium task testing.");

        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/projects/"), 10000);

        await driver.findElement(By.linkText("+ Add Task")).click();

        await driver.findElement(By.name("title")).sendKeys(taskName);
        await driver.findElement(By.name("description"))
            .sendKeys("Task created through Selenium automation.");

        await driver.findElement(By.name("priority")).sendKeys("high");

        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/projects/"), 10000);

        const pageText = await driver.findElement(By.tagName("body")).getText();

        assert.ok(pageText.includes(taskName), "Created task was not found.");
        assert.ok(pageText.toLowerCase().includes("high"), "High priority was not displayed.");

        console.log("PASS: Task was created successfully with high priority.");

    } catch (error) {
        console.log("FAIL:", error.message);
        throw error;
    } finally {
        await driver.quit();
    }
}

testTaskCreation();
