import { fetch } from "expo/fetch"

export async function getTicket(url: string, moodleSession: string) {
    await fetch(url, {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "Cookie": moodleSession
        }
    });
}