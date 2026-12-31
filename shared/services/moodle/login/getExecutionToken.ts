import { fetch } from "expo/fetch"
import { cleanCookie } from "../utils/cookies";

export async function getExecutionToken(): Promise<[executionToken: string, localeCookie: string]> {
    const res = await fetch("https://cas-simsu.grenet.fr/login?service=https%3A%2F%2Fcours.univ-grenoble-alpes.fr%2Flogin%2Findex.php", {
        method: "GET",
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache"
        }
    });
    const html = await res.text();
    const match = html.match(/name="execution"\s+value="([^"]+)"/);
    const execution = match![1];
    const localeCookie = res.headers.get("Set-Cookie") || "";
    return [execution, cleanCookie(localeCookie)];
}