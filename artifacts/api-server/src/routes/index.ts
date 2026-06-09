import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import jobsRouter from "./jobs";
import applicationsRouter from "./applications";
import companiesRouter from "./companies";
import staticRouter from "./categories-counties";
import profileRouter from "./profile";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";
import savedJobsRouter from "./savedJobs";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/jobs/saved", savedJobsRouter);
router.use("/jobs", jobsRouter);
router.use("/applications", applicationsRouter);
router.use("/companies", companiesRouter);
router.use(staticRouter);
router.use("/profile", profileRouter);
router.use("/dashboard", dashboardRouter);
router.use("/admin", adminRouter);
router.use("/notifications", notificationsRouter);

export default router;
