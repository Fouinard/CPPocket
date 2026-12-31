import { getExecutionToken } from "./login/getExecutionToken"
import { getMoodleSessionId } from "./login/getMoodleSessionId"
import { getTicket } from "./login/getTicket"
import { postConnection } from "./login/postConnection"
import { validateSession } from "./login/validateSession"
import Logger from "../logger/Logger"
import { AppError } from "@/shared/errors/AppError"
import { getProfilePage } from "./content/getProfilePage"

export class MoodleAPI {
    public static async createMoodleSession(): Promise<string> {
        try {
            const session1 = await getMoodleSessionId()
            const executionToken = await getExecutionToken()
            const postResult = await postConnection(...executionToken)
            await getTicket(postResult[1], session1)
            return await validateSession(session1)
        } catch (error) {
            Logger.error("Error creating Moodle session:", error)
            throw new AppError("AUTH_FAILED", "Failed to create Moodle session", { cause: error })
        }
    }

    public static async getAcademicEmailAdress(session: string): Promise<string> {
        const profilePage = await getProfilePage(session)
        const email = [...profilePage.querySelectorAll('a[href^="mailto:"]')]
            .map(a => decodeURIComponent(a.getAttribute('href')!.replace('mailto:', '')))
            .find(email => email.includes("@"));
        return email?.toLowerCase() || "";
    }
}