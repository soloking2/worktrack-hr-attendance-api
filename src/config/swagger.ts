import swaggerJSDoc from "swagger-jsdoc";
import { env } from "./env.ts";
import type { SwaggerOptions } from "swagger-ui-express";

const url = env.NODE_ENV === "production" ? "" : `http://localhost:${env.PORT}/api/`

const options: SwaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Worktract HR Attendance API",
            version: "1.0.0",
            description: "API for HR tracking"
        },
        servers: [
            {
                url,
                description: env.NODE_ENV === "production" ? "Production Server" : "Development Server"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {type: "http", scheme: "bearer", bearerFormat: "JWT"}
            }
        }
    },
    apis: ["./src/modules/**/**/*.js"]
};

const swaggerSpecs = swaggerJSDoc(options);
export default swaggerSpecs;