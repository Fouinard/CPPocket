import Logger from "@/shared/services/logger/Logger";
import { MoodleAPI } from "@/shared/services/moodle/MoodleAPI";
import CookieManager from "@preeternal/react-native-cookie-manager";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { BackHandler, Text } from "react-native";

const MOODLE_URL = "https://cours.univ-grenoble-alpes.fr/my/courses.php";

export default function MoodlePage() {
    const [isReady, setIsReady] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [canGoBack, setCanGoBack] = useState(false);
    const webViewRef = useRef<WebView<unknown> | null>(null);

    const goBackInWebView = useCallback(() => {
        webViewRef.current?.goBack();
    }, []);

    useFocusEffect(
        useCallback(() => {
            const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
                if (!canGoBack) {
                    return false;
                }

                goBackInWebView();
                return true;
            });

            return () => subscription.remove();
        }, [canGoBack, goBackInWebView])
    );

    useEffect(() => {
        async function createMoodleSession() {
            try {
                const session = await MoodleAPI.createMoodleSession();
                const cookieParts = session.split(";").map((cookie) => cookie.trim()).filter(Boolean);
                if (cookieParts.length === 0) {
                    throw new Error("Received an empty Moodle session");
                }

                const cookiesByName = new Map<string, {
                    name: string;
                    value: string;
                    path: string;
                    secure: boolean;
                }>();
                for (const value of cookieParts) {
                    const separator = value.indexOf("=");
                    if (separator <= 0) {
                        throw new Error("Received malformed Moodle cookie data");
                    }

                    const cookie = {
                        name: value.slice(0, separator).trim(),
                        value: value.slice(separator + 1),
                        path: "/",
                        secure: true,
                    };
                    cookiesByName.set(cookie.name, cookie);
                }
                const cookies = [...cookiesByName.values()];

                await Promise.all(cookies.map(({ name }) => CookieManager.clearByName(MOODLE_URL, name, {
                    iosCookieStore: "webKit",
                })));

                const success = await CookieManager.setMany(MOODLE_URL, cookies, {
                    iosCookieStore: "webKit",
                });
                if (!success) {
                    throw new Error("Failed to store Moodle cookies");
                }

                const storedCookieHeader = await CookieManager.getCookieHeader(MOODLE_URL, {
                    iosCookieStore: "webKit",
                });
                const storedCookiePairs = storedCookieHeader.split(";").map((cookie) => cookie.trim());
                const storedCookieNames = storedCookiePairs.map((cookie) => cookie.split("=")[0]);
                const missingCookies = cookies
                    .filter(({ name, value }) => !storedCookiePairs.includes(`${name}=${value}`))
                    .map(({ name }) => name);
                if (missingCookies.length > 0) {
                    throw new Error(`Moodle cookies are unavailable to the WebView: ${missingCookies.join(", ")}`);
                }

                const duplicatedNames = cookies
                    .map(({ name }) => name)
                    .filter((name) => storedCookieNames.filter((storedName) => storedName === name).length > 1);
                if (duplicatedNames.length > 0) {
                    throw new Error(`Duplicate Moodle cookies in the WebView store: ${duplicatedNames.join(", ")}`);
                }

                console.log("Moodle cookies available to WebView:", storedCookieNames);
                setIsReady(true);
            } catch (error) {
                Logger.error("Error while creating Moodle session:", error);
                setHasError(true);
            }
        }

        createMoodleSession();
    }, []);

    return (
        <SafeAreaView className="flex-1 bg-bg">
            {isReady ? (
                <WebView<unknown>
                    ref={webViewRef}
                    source={{ uri: MOODLE_URL }}
                    sharedCookiesEnabled
                    thirdPartyCookiesEnabled
                    onNavigationStateChange={(navState) => {
                        setCanGoBack(navState.canGoBack);
                        console.log("Moodle URL:", navState.url);
                    }}
                    onHttpError={(event) => {
                        console.log("HTTP Error:", event.nativeEvent);
                    }}
                    onError={(event) => {
                        console.log("WebView Error:", event.nativeEvent);
                    }}
                />
            ) : (
                <Text className="text-text text-lg w-full pt-5 text-center">
                    {hasError ? "Connexion à Moodle impossible." : "Chargement..."}
                </Text>
            )}
        </SafeAreaView>
    );
}
