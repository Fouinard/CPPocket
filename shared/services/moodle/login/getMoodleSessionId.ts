import { fetch } from "expo/fetch";
import { cleanCookie } from "../utils/cookies";

export async function getMoodleSessionId(): Promise<string> {
    const res = await fetch("https://cours.univ-grenoble-alpes.fr/my/courses.php", {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache"
        }
    });
    const MoodleSessionm2 = res.headers.get("Set-Cookie")
    return cleanCookie(MoodleSessionm2 || "");
}