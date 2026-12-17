import {createClient} from "redis";
import { env } from "./env.ts";

const redisUrl: string = env.REDIS_URL;

const redis = createClient({
    url: redisUrl,
    disableOfflineQueue: true,
    socket: {
        reconnectStrategy: false
    }
})

export default redis;
