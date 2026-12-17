import type { Request, Response } from "express";

const notFoundMiddleware = (req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        status: "fail",
        message: `Route not found ${req.originalUrl}`
    })
}

export default notFoundMiddleware;