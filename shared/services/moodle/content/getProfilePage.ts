import { fetch } from "expo/fetch"
import { parse } from "node-html-parser"

export async function getProfilePage(moodleCookies: string) {
    const res = await fetch("https://cours.univ-grenoble-alpes.fr/user/profile.php", {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "Cookie": moodleCookies
        }
    });
    const html = await res.text();
    return parse(html);
}