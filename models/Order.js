const { pool } = require("../db");

/* =========================
   CREATE ORDER FROM CART
========================= */
async function createOrderFromCart(userId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const cartRes = await client.query(
      `SELECT id FROM carts WHERE user_id = $1 AND deleted_at IS NULL ORDER BY id DESC LIMIT 1`,
      [userId]
    );
    if (!cartRes.rows[0]) throw new Error("Cart not found");
    const cartId = cartRes.rows[0].id;

    const itemsRes = await client.query(
      `
      SELECT
        ci.quantity,
        so.id AS offer_id,
        so.supplier_id,
        COALESCE(so.discount_price_mnt, so.regular_price_mnt) AS price,
        pv.id AS variant_id,
        pv.sku,
        p.name_mn
      FROM cart_items ci
      JOIN supplier_offers so ON so.id = ci.offer_id
      JOIN product_variants pv ON pv.id = so.variant_id
      JOIN products p ON p.id = pv.product_id
      WHERE ci.cart_id = $1 AND ci.deleted_at IS NULL
      `,
      [cartId]
    );

    if (!itemsRes.rows.length) throw new Error("Cart empty");

    const orderCode = `ORD-${Date.now()}`;

    const orderRes = await client.query(
      `
      INSERT INTO orders (user_id, order_code, status, subtotal_mnt, total_mnt)
      VALUES ($1, $2, 'pending', 0, 0)
      RETURNING *
      `,
      [userId, orderCode]
    );
    const order = orderRes.rows[0];

    const supplierMap = new Map();

    for (const item of itemsRes.rows) {
      if (!supplierMap.has(item.supplier_id)) {
        const soRes = await client.query(
          `
          INSERT INTO supplier_orders (order_id, supplier_id, status, delivery_status)
          VALUES ($1, $2, 'pending', 'pending')
          RETURNING id
          `,
          [order.id, item.supplier_id]
        );
        supplierMap.set(item.supplier_id, soRes.rows[0].id);
      }
    }

    let subtotal = 0;

    for (const item of itemsRes.rows) {
      const lineTotal = Number(item.price) * item.quantity;
      subtotal += lineTotal;

      await client.query(
        `
        INSERT INTO order_items
        (order_id, supplier_order_id, offer_id, variant_id,
         name_mn_snapshot, sku_snapshot, unit_price_mnt, quantity, line_total_mnt)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          order.id,
          supplierMap.get(item.supplier_id),
          item.offer_id,
          item.variant_id,
          item.name_mn,
          item.sku,
          item.price,
          item.quantity,
          lineTotal,
        ]
      );
    }

    const updated = await client.query(
      `
      UPDATE orders
      SET subtotal_mnt = $1, total_mnt = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
      `,
      [subtotal, order.id]
    );

    await client.query(`DELETE FROM cart_items WHERE cart_id = $1`, [cartId]);

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/* =========================
   READ
========================= */
async function getOrderById(id) {
  const { rows } = await pool.query(
    `SELECT * FROM orders WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );
  return rows?.[0];
}

async function getOrdersByUser(userId) {
  const { rows } = await pool.query(
    `
    SELECT * FROM orders
    WHERE user_id = $1 AND deleted_at IS NULL
    ORDER BY created_at DESC
    `,
    [userId]
  );
  return rows;
}

/* =========================
   SHIPMENTS BY ORDER
========================= */
async function getShipmentsByOrderId(orderId) {
  const { rows } = await pool.query(
    `
    SELECT
      s.*,
      sm.name_mn AS shipping_method_name_mn,
      so.supplier_id
    FROM shipments s
    JOIN supplier_orders so ON so.id = s.supplier_order_id
    JOIN shipping_methods sm ON sm.id = s.shipping_method_id
    WHERE so.order_id = $1
      AND s.deleted_at IS NULL
    ORDER BY s.created_at DESC
    `,
    [orderId]
  );
  return rows;
}

/* =========================
   UPDATE / DELETE
========================= */
async function updateOrder(id, dto) {
  const fields = [];
  const values = [];
  let i = 1;

  for (const [k, v] of Object.entries(dto)) {
    fields.push(`${k} = $${i++}`);
    values.push(v);
  }
  if (!fields.length) return getOrderById(id);

  values.push(id);

  const { rows } = await pool.query(
    `
    UPDATE orders
    SET ${fields.join(", ")}, updated_at = NOW()
    WHERE id = $${i}
    RETURNING *
    `,
    values
  );
  return rows[0];
}

async function deleteOrder(id) {
  await pool.query(
    `UPDATE orders SET deleted_at = NOW() WHERE id = $1`,
    [id]
  );
}

module.exports = {
  createOrderFromCart,
  getOrderById,
  getOrdersByUser,
  getShipmentsByOrderId,
  updateOrder,
  deleteOrder,
};