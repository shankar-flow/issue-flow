// server/src/index.ts
import express, { Request, Response } from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import projectsRouter from "./routes/projects.routes.js";
import issuesRouter from "./routes/issues.routes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

interface HealthResponse {
  status: "OK" | "DEGRADED";
  timestamp: string;
  uptime: number;
  environment: string;
}

app.get("/health", (_req: Request, res: Response<HealthResponse>) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/issues", issuesRouter);

app.listen(PORT, () => {
  console.log(`🚀 [issue-flow server]: Running live on http://localhost:${PORT}`);
});