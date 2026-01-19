import { APIRequestContext, expect } from "@playwright/test";

export class ApiUtils {
  private request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async createUser(): Promise<{
    userId: string;
    username: string;
    password: string;
  }> {
    const username = `user_${Math.random().toString(36).substring(2, 10)}`;
    const password = this.generatePassword();

    const response = await this.request.post("/Account/v1/User", {
      data: {
        userName: username,
        password: password,
      },
    });

    // If it's a 400, log the actual reason from the API
    if (!response.ok()) {
      const errorBody = await response.text();
      console.error(
        `User Creation Failed: ${response.status()} - ${errorBody}`,
      );
    }

    expect(response.status(), "Check if user creation was successful").toBe(
      201,
    );
    const responseBody = await response.json();

    return {
      userId: responseBody.userID,
      username: username,
      password: password,
    };
  }

  async getToken(username: string, password: string): Promise<string> {
    const response = await this.request.post("/Account/v1/GenerateToken", {
      data: {
        userName: username,
        password: password,
      },
    });

    expect(response.ok()).toBeTruthy();
    const responseBody = await response.json();

    // DemoQA returns 200 even if token generation fails (e.g., "User not found")
    // We must check the status field inside the JSON
    expect(responseBody.status, "Token status should be Success").toBe(
      "Success",
    );

    return responseBody.token;
  }

  /**
   * Generates a password that strictly follows DemoQA rules:
   * 8+ chars, 1 Upper, 1 Lower, 1 Number, 1 Special (!@#$)
   */
  private generatePassword(): string {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$"; // Reduced set to avoid API parsing issues

    let password = "";
    password += upper[Math.floor(Math.random() * upper.length)];
    password += lower[Math.floor(Math.random() * lower.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    const allChars = upper + lower + numbers + special;
    for (let i = 4; i < 10; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    return password;
  }

  async addBooksToUser(
    userId: string,
    token: string,
  ): Promise<{ titles: string[]; isbns: string[] }> {
    const booksResponse = await this.request.get("/BookStore/v1/Books");

    expect(booksResponse.ok()).toBeTruthy();

    const booksData = await booksResponse.json();
    // Ensure there are at least 2 books in the catalog
    const selectedBooks = booksData.books.slice(0, 2);

    const isbns = selectedBooks.map((book: { isbn: string }) => book.isbn);
    const collectionOfIsbns = isbns.map((isbn: string) => ({ isbn }));

    const addBooksResponse = await this.request.post("/BookStore/v1/Books", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        userId: userId,
        collectionOfIsbns: collectionOfIsbns,
      },
    });

    expect(addBooksResponse.status(), "Books should be added").toBe(201);

    return {
      titles: selectedBooks.map((book: { title: string }) => book.title),
      isbns: isbns,
    };
  }

  async deleteBook(userId: string, isbn: string, token: string): Promise<void> {
    const response = await this.request.delete("/BookStore/v1/Book", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        userId: userId,
        isbn: isbn,
      },
    });
    // Если падает с 401, выведем детали для отладки
    if (response.status() === 401) {
      const body = await response.text();
      console.error(`Unauthorized! UserId: ${userId}, Token ${token}`);
      console.error(`Response body: ${body}`);
    }

    // Demo QA при успешном удалении возвращает 204 No Content
    expect(response.status(), `Expected 204 but got ${response.status()}`).toBe(
      204,
    );
  }
}
