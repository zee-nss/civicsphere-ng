import { useSyncExternalStore } from "react";
import { getQueueSnapshot, getServerSnapshot, subscribeQueue } from "@/lib/report-queue";

export const useReportQueue = () => useSyncExternalStore(subscribeQueue, getQueueSnapshot, getServerSnapshot);
