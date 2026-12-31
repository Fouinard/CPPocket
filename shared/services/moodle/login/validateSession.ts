import { fetch } from "expo/fetch"
import { cleanCookie, joinCookies } from "../utils/cookies";

export async function validateSession(moodleSession: string) {
    const res = await fetch("https://cours.univ-grenoble-alpes.fr/login/index.php", {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "Cookie": moodleSession
        }
    });
    const redirection = res.headers.get("Location");
    const cookies = res.headers.get("Set-Cookie");
    const cleanedCookies = cookies?.split(",").map(cleanCookie).filter(c => c.includes("=") && !c.includes("deleted"));
    const joinedCookies = joinCookies(cleanedCookies || []);

    await fetch(redirection || "", {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "Cookie": joinedCookies
        }
    });

    return joinedCookies;
}