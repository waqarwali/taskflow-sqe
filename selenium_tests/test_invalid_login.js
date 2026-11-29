const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

async function testInvalidLogin() {
    const driver = await new Builder().forBrowser("chrome").build();

    try {
        await driver.get("http://127.0.0.1:5000/login");

        await driver.findElement(By.name("email")).sendKeys("charan@taskflow.com");
        await driver.findElement(By.name("password")).sendKeys("wrongpassword");
        await driver.findElement(By.css("button[type='submit']")).click();

        const errorMessage = await driver.wait(
            until.elementLocated(By.css(".flash-danger, .alert-danger")),
            5000
        );

        const message = await errorMessage.getText();

        assert.strictEqual(message, "Invalid email or password.");

        console.log("PASS: Invalid login is rejected with the correct error message.");

    } catch (error) {
        console.log("FAIL:", error.message);
        throw error;
    } finally {
        await driver.quit();
    }
}

testInvalidLogin();
