export function cleanCookie(cookie: string): string {
    return cookie.split(";")[0].trim();
}

export function joinCookies(cookies: string[]): string {
    return cookies.map(cleanCookie).join("; ");
}