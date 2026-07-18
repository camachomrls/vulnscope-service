import { Router } from 'express';
import { CveController } from '../controllers/CveController';

const router = Router();
const cveController = new CveController();

router.get('/cves', cveController.getCves);
router.get('/cves/:id', cveController.getCveById);
router.get('/statistics', cveController.getStatistics);
router.get('/top-products', cveController.getTopProducts);

export default router;
