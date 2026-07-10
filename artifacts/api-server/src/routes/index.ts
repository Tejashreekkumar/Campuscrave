import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import feedbackRouter from "./feedback";
import walletRouter from "./wallet";
import adminRouter from "./admin";
import displayRouter from "./display";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/menu", menuRouter);
router.use("/orders", ordersRouter);
router.use("/feedback", feedbackRouter);
router.use("/wallet", walletRouter);
router.use("/admin", adminRouter);
router.use("/display", displayRouter);

export default router;
