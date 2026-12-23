import {createClient} from "redis";
import { createNodeRedisClient, RedisConnection } from "bullmq";
import { env } from "./env.ts";

const connection = RedisConnection.clientFactory = (opts) => {
  const raw = createClient({ url: `redis://${opts.host ?? env.REDIS_HOST}:${opts.port ?? env.REDIS_PORT}` });
  return createNodeRedisClient(raw);
};

export default connection;

