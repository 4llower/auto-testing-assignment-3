import { test, expect } from "@playwright/test";
import { ApiUtils } from "../src/utils/ApiUtils";
import { ProfilePage } from "../src/pages/ProfilePage";

// execute tests serially to maintain state and share data across dependent steps.
test.describe.configure({ mode: "serial" });

type UserData = {
  userId: string;
  username: string;
  password: string;
};

type Books = {
  titles: string[];
  isbns: string[];
};

const BASE_URL = "https://demoqa.com";
const LOGIN_URL = `https://demoqa.com/login`;

test.describe("Bookstore Workflow: API & UI Sync", () => {
  let apiUtils: ApiUtils;
  let profilePage: ProfilePage;

  let userData: UserData;
  let addedBooks: Books;

  test.beforeAll(async ({ playwright }) => {
    const requestContext = await playwright.request.newContext({
      baseURL: BASE_URL,
    });
    apiUtils = new ApiUtils(requestContext);
  });

  test("API Setup: Create user and populate collection", async () => {
    userData = await apiUtils.createUser();
    const token = await apiUtils.getToken(userData.username, userData.password);

    addedBooks = await apiUtils.addBooksToUser(userData.userId, token);

    expect(addedBooks.isbns.length).toBe(2);
  });

  test("UI Verification: Login and check collection", async ({ page }) => {
    profilePage = new ProfilePage(page);

    await page.goto(`${BASE_URL}/login`);
    await profilePage.usernameField.fill(userData.username);
    await profilePage.passwordField.fill(userData.password);
    await profilePage.loginButton.click();

    await expect(page).toHaveURL(/.*profile/);
    await profilePage.verifyBooksVisible(addedBooks.titles);
  });

  test("Final Sync: Delete book via API and verify UI refresh", async ({
    page,
  }) => {
    profilePage = new ProfilePage(page);
    const token = await apiUtils.getToken(userData.username, userData.password);
    const isbnToDelete = addedBooks.isbns[0];
    const titleToDelete = addedBooks.titles[0];
    const titleToKeep = addedBooks.titles[1];

    await apiUtils.deleteBook(userData.userId, isbnToDelete, token);
    await page.goto(LOGIN_URL);
    await profilePage.usernameField.fill(userData.username);
    await profilePage.passwordField.fill(userData.password);
    await profilePage.loginButton.click();

    await profilePage.verifyBookNotVisible(titleToDelete);
    await profilePage.verifyBooksVisible([titleToKeep]);
  });
});
