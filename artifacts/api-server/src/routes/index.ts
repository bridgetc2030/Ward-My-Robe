import { Router, type IRouter } from "express";
import healthRouter from "./health";
import wardrobeRouter from "./wardrobe";
import outfitsRouter from "./outfits";
import weatherRouter from "./weather";

const router: IRouter = Router();

router.use(healthRouter);
router.use(wardrobeRouter);
router.use(outfitsRouter);
router.use(weatherRouter);

export default router;
