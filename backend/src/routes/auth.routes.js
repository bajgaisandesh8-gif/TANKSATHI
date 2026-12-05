import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';

const router = Router();

router.get('/me', authenticateUser, (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

export default router;
