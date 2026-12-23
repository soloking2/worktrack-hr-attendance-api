import app from "./app.ts";
import { env } from "./config/env.ts";
import logger from "./config/logger.ts";
import { startDailyCron } from "./jobs/dailyAttendance.cron.ts";
import "./jobs/attendance.worker.ts";

const PORT = env.PORT;

const start = () => {
  try {
    //Start the conr scheduler
    startDailyCron();
    
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${env.PORT}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error(`Error starting server: ${error}`);
    process.exit(1);
  }
};

start();
