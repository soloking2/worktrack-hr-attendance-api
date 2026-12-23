import { Worker, Job } from "bullmq";
import { env } from "../config/env.ts";
import { AttendanceService } from "../modules/attendance/attendance.service.ts";
import logger from "../config/logger.ts";
import connection from "../config/redis.ts";

const attendanceService = new AttendanceService();

const attendanceWorker = new Worker(
  "attendance-processing",
  async (job: Job) => {
    const { date } = job.data;
    logger.info({ date }, "Processing Daily Attendance ...");
    const result = await attendanceService.processDay(date);
    logger.info({ result }, "Daily Attendance Processinf complete ...");

    return result;
  },
  {
    connection,
  },
);

attendanceWorker.on("completed", (job: Job) => {
  logger.info({ jobId: job.id }, "Attendance Job completed");
});
attendanceWorker.on("failed", (job: Job | undefined, err: Error) => {
  logger.info({ jobId: job?.id }, "Attendance Job failed");
});

export default attendanceWorker;
