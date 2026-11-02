import type { NextFunction, Request, Response } from "express"

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

/** Requires `userId` in body or `x-user-id` header; attaches it to `req.userId`. */
export function requireUserId(req: Request, res: Response, next: NextFunction) {
  const headerId = req.headers["x-user-id"]
  const userId =
    (typeof req.body?.userId === "string" && req.body.userId) ||
    (typeof headerId === "string" && headerId) ||
    null

  if (!userId) {
    return res.status(400).json({ error: "validation_error", message: "userId is required" })
  }

  req.userId = userId
  return next()
}
