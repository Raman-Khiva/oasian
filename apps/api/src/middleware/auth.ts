import type { NextFunction, Request, Response } from "express"

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

/** Requires `userId` in the request body; attaches it to `req.userId`. */
export function requireUserId(req: Request, res: Response, next: NextFunction) {
  const userId = req.body?.userId
  if (!userId || typeof userId !== "string") {
    return res.status(400).json({ error: "validation_error", message: "userId is required" })
  }
  req.userId = userId
  return next()
}
