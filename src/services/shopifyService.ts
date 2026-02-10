import axios from 'axios';
import { env } from '../config/env';
import { ShopifyOrder } from '../types/shopify';

const baseUrl = `https://${env.SHOPIFY_STORE_DOMAIN}/admin/api/${env.SHOPIFY_API_VERSION}`;

function normalizeOrder(order: any): ShopifyOrder {
  const fulfillments = order.fulfillments ?? [];
  const firstFulfillment = fulfillments[0];

  return {
    id: String(order.id),
    name: order.name,
    email: order.email,
    financial_status: order.financial_status,
    fulfillment_status: order.fulfillment_status,
    created_at: order.created_at,
    tracking_numbers: firstFulfillment?.tracking_numbers ?? [],
    tracking_company: firstFulfillment?.tracking_company
  };
}

export async function getOrdersByEmail(email: string): Promise<ShopifyOrder[]> {
  const response = await axios.get(`${baseUrl}/orders.json`, {
    params: {
      status: 'any',
      email,
      limit: 5
    },
    headers: {
      'X-Shopify-Access-Token': env.SHOPIFY_ADMIN_API_TOKEN
    }
  });

  return (response.data.orders ?? []).map(normalizeOrder);
}

export async function getOrderById(orderId: string): Promise<ShopifyOrder | null> {
  const response = await axios.get(`${baseUrl}/orders.json`, {
    params: {
      status: 'any',
      name: `#${orderId}`,
      limit: 1
    },
    headers: {
      'X-Shopify-Access-Token': env.SHOPIFY_ADMIN_API_TOKEN
    }
  });

  const order = response.data.orders?.[0];
  return order ? normalizeOrder(order) : null;
}
