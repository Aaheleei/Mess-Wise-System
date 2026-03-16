import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import mealsRouter from "./meals";
import menuRouter from "./menu";
import attendanceRouter from "./attendance";
import feedbackRouter from "./feedback";
import wasteRouter from "./waste";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(mealsRouter);
router.use(menuRouter);
router.use(attendanceRouter);
router.use(feedbackRouter);
router.use(wasteRouter);
router.use(analyticsRouter);

export default router;
