import { Router } from 'express';
import { getOrdersByEmail } from '../services/shopifyService';

export const shopifyRouter = Router();

shopifyRouter.get('/shopify/orders/:email', async (req, res, next) => {
  try {
    const email = req.params.email;
    const orders = await getOrdersByEmail(email);
    res.status(200).json({ orders });
  } catch (error) {
    next(error);
  }
});
