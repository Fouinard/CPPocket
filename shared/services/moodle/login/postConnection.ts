import { fetch } from "expo/fetch"
import { StorageManager } from "../../storage/storage";
import { cleanCookie } from "../utils/cookies";

export async function postConnection(executionToken: string, localeCookie: string): Promise<[tgcCookie: string, redirectUrl: string]> {
    const username = await StorageManager.Secure.get("username");
    const password = await StorageManager.Secure.get("password");
    const body = `username=${username}&password=${password}&execution=${executionToken}&_eventId=submit&geolocation=`;
    const res = await fetch("https://cas-simsu.grenet.fr/login?service=https%3A%2F%2Fcours.univ-grenoble-alpes.fr%2Flogin%2Findex.php", {
        method: "POST",
        body: body,
        redirect: "manual",
        credentials: "omit",
        headers: {
            "cache-control": "no-cache",
            "pragma": "no-cache",
            "content-type": "application/x-www-form-urlencoded",
            "Cookie": localeCookie
        }
    });
    const tgcCookie = res.headers.get("Set-Cookie") || "";
    const redirectUrl = res.headers.get("Location") || "";
    return [cleanCookie(tgcCookie), redirectUrl];
}