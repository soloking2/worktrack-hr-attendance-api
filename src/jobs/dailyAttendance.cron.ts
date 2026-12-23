import cron from "node-cron";
import dayjs from "dayjs";
import { attendanceQueue } from "./attendance.queue.ts";
import logger from "../config/logger.ts";

export function startDailyCron() {
  cron.schedule("55 23 * * *", async () => {
    const today = dayjs().format("YYY-MM-DD");
    logger.info({ date: today }, "Cron: Adding daily attendance processing job");
    await attendanceQueue.add("process-day", { date: today });
});
logger.info( "Daily attendance cron scheduled at 23:55");
}
