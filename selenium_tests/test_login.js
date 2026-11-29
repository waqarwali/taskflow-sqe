const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

async function testLogin() {
    const driver = await new Builder().forBrowser("chrome").build();

    try {
        await driver.get("http://127.0.0.1:5000/login");

        await driver.findElement(By.name("email")).sendKeys("charan@taskflow.com");
        await driver.findElement(By.name("password")).sendKeys("user123");
        await driver.findElement(By.css("button[type='submit']")).click();

        await driver.wait(until.urlContains("/dashboard"), 10000);

        console.log("PASS: Valid user login redirects to dashboard.");
    } catch (error) {
        console.log("FAIL:", error.message);
        throw error;
    } finally {
        await driver.quit();
    }
}

testLogin();
