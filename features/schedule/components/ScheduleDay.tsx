import { AppError } from "@/shared/errors/AppError";
import Logger from "@/shared/services/logger/Logger";
import { formatDateKey } from "@/shared/utils/Time";
import { memo, useCallback, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import useSchedule from "../hooks/useScheduleDay";
import { SchedulePeriod } from "../types";
import Break from "./Break";
import { Lesson } from "./Lesson";
import MultipleLessons from "./MultipleLessons";

export default memo(function ScheduleDay({ date }: { date: Date }) {
    const { data, isLoading, refetch, error } = useSchedule(date);
    const [refreshing, setRefreshing] = useState(false);
    Logger.info("Rendering ScheduleDay component", { date });
    const hasRefreshedRef = useRef(false);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        hasRefreshedRef.current = true;
        try {
            Logger.info("Refreshing schedule day", { date });
            await refetch();
        } catch (e) {
            Logger.error("Schedule refresh failed", e);
        } finally {
            setRefreshing(false);
        }
    }, [refetch, date]);

    const periods = data?.periods ?? [];

    return (
        <ScrollView
            key={`schedule-day-${date.toISOString()}`}
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerClassName={
                !isLoading && periods.length > 0
                    ? "flex-col gap-2 pb-[200] mb-4"
                    : "flex-grow justify-center items-center"
            }
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor="#687076"
                    colors={["#687076"]}
                />
            }
        >
            {error && error instanceof AppError && ["NOT_FOUND", "NETWORK", "FORBIDDEN"].includes(error.code) && (
                <Text className="text-text text-base font-medium text-center">
                    Impossible de récupérer l'emploi du temps pour cette date.
                </Text>
            )}
            {!error && isLoading && (
                <View className="items-center">
                    <ActivityIndicator size="large" color="#687076" />
                    <Text className="text-text mt-3 text-base font-medium">
                        Chargement...
                    </Text>
                </View>
            )}

            {!error && !isLoading && periods.length === 0 && (
                <Text className="text-text text-base font-medium">
                    Aucun cours aujourd'hui.
                </Text>
            )}

            {!error && !isLoading && periods.map((period: SchedulePeriod, index) => {
                const startMs = new Date(period.startDate).getTime();
                const endMs = new Date(period.endDate).getTime();
                const dateKey = formatDateKey(period.startDate);

                if (!period.lessons) {
                    return (
                        <Break
                            key={`break-${dateKey}-${startMs}-${endMs}-${index}`}
                            startDate={period.startDate}
                            endDate={period.endDate}
                        />
                    );
                }

                if (period.lessons.length === 1) {
                    const lesson = period.lessons[0];
                    const lessonStartMs = new Date(lesson.startDate).getTime();
                    const lessonEndMs = new Date(lesson.endDate).getTime();
                    return (
                        <Lesson
                            key={`lesson-${dateKey}-${lesson.subject}-${lessonStartMs}-${lessonEndMs}-${index}`}
                            lessonData={lesson}
                        />
                    );
                }

                const lessonsSig = period.lessons
                    .map((l) => `${l.subject}-${new Date(l.startDate).getTime()}-${new Date(l.endDate).getTime()}`)
                    .join("|");

                return (
                    <MultipleLessons
                        key={`multi-${dateKey}-${startMs}-${endMs}-${lessonsSig}-${index}`}
                        startDate={period.startDate}
                        endDate={period.endDate}
                        lessons={period.lessons}
                    />
                );
            })}
        </ScrollView>
    );
})