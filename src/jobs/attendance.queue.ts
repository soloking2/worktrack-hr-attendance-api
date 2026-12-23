import { Queue } from "bullmq";
import { env } from "../config/env.ts";
import connection from "../config/redis.ts";

export const attendanceQueue = new Queue("attendance-processing", {
    connection,
    defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
    }
})