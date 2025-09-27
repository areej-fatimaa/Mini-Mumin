import * as cookies from "@/Functions/cookies/cookieAbstractions";

describe("Cookie Functions", () => {
  beforeAll(() => {
    // Mock document.cookie for testing purposes
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  afterEach(() => {
    // Reset document.cookie after each test
    document.cookie = '';
  });

  test("setCookie sets a cookie correctly", () => {
    cookies.setCookie("testCookie", "testValue", 7);
    
    expect(document.cookie).toContain("testCookie=testValue");
  });

  test("setCookie sets a cookie with expiry date", () => {
    const days = 7;
    cookies.setCookie("testCookieWithExpiry", "testValue", days);
    
    const expiryDate = new Date(Date.now() + days * 864e5).toUTCString();
    expect(document.cookie).toContain(`expires=${expiryDate}`);
  });

  test("getCookie retrieves a cookie correctly", () => {
    document.cookie = "testCookie=testValue";
    const result = cookies.getCookie("testCookie");

    expect(result).toBe("testValue");
  });

  test("getCookie returns null for a non-existent cookie", () => {
    document.cookie = "testCookie=testValue";
    const result = cookies.getCookie("nonExistentCookie");

    expect(result).toBeNull();
  });

  test("getCookiesJSON retrieves a cookie as a JSON object", () => {
    document.cookie = "testCookie=true";
    const result = cookies.getCookiesJSON("testCookie");

    expect(result).toEqual({ testCookie: true });
  });

  test("deleteCookie deletes a cookie", () => {
    document.cookie = "testCookie=testValue";
    cookies.deleteCookie("testCookie");
    
    expect(document.cookie).not.toContain("testCookie=testValue");
  });

  test("safeJSONParse returns parsed JSON or null", () => {
    const validJson = '{"key": "value"}';
    const invalidJson = "invalid json";
    
    expect(cookies.safeJSONParse(validJson)).toEqual({ key: "value" });
    expect(cookies.safeJSONParse(invalidJson)).toBeNull();
    expect(cookies.safeJSONParse(null)).toBeNull();
  });
});
