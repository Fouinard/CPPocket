import { fetch } from "expo/fetch"

export async function getRedirection(moodleSession: string): Promise<string> {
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
    return redirection || "";
}