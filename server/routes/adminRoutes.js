
const nodemailer = require("nodemailer");
const { verifyToken, adminOnly } = require("../middleware/authMiddleware");

const express = require("express");
const router = express.Router();
router.use(verifyToken, adminOnly);
const db = require("../config/db");


// Dashboard summary
router.get("/stats", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM orders) AS totalOrders,
        (SELECT COALESCE(SUM(total_amount), 0)
         FROM orders
         WHERE order_status = 'Delivered') AS totalEarnings,
        (SELECT COUNT(*) FROM foods) AS totalFoods,
        (SELECT COUNT(*) FROM categories) AS totalCategories
    `);

    res.json({ success: true, stats: rows[0] });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics",
    });
  }
});

// Last 7 days delivered sales
router.get("/sales", async (req, res) => {
  try {
    const [sales] = await db.query(`
      SELECT
        DATE(created_at) AS sale_date,
        COALESCE(SUM(total_amount), 0) AS earnings,
        COUNT(*) AS total_orders
      FROM orders
      WHERE order_status = 'Delivered'
        AND created_at >= CURDATE() - INTERVAL 6 DAY
      GROUP BY DATE(created_at)
      ORDER BY sale_date ASC
    `);

    res.json({ success: true, sales });
  } catch (error) {
    console.error("Sales statistics error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load sales statistics",
    });
  }
});
// Get all contact messages
router.get("/messages", async (req, res) => {
  try {
    const [messages] = await db.query(`
      SELECT *
      FROM contact_messages
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      messages,
    });

  } catch (error) {
    console.error("Fetch messages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load contact messages.",
    });
  }
});


// Get unread message count
router.get("/messages/unread-count", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT COUNT(*) AS unreadCount
      FROM contact_messages
      WHERE is_read = 0
    `);

    res.json({
      success: true,
      unreadCount: Number(rows[0].unreadCount),
    });

  } catch (error) {
    console.error("Unread count error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load unread count.",
    });
  }
});


// Mark message as read
router.patch("/messages/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const [result] = await db.query(
      `UPDATE contact_messages
       SET is_read = 1
       WHERE id = ?`,
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    res.json({
      success: true,
      message: "Message marked as read.",
    });

  } catch (error) {
    console.error("Mark message read error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update message.",
    });
  }
});


// Delete contact message
router.delete("/messages/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const [result] = await db.query(
      "DELETE FROM contact_messages WHERE id = ?",
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    res.json({
      success: true,
      message: "Contact message deleted successfully.",
    });

  } catch (error) {
    console.error("Delete message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete message.",
    });
  }
});



// REPLY TO CUSTOMER BY GMAIL

router.post("/messages/:id/reply", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const reply = String(req.body.reply || "").trim();

    if (!Number.isInteger(id) || id <= 0 || !reply) {
      return res.status(400).json({
        success: false,
        message: "Invalid message or reply.",
      });
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return res.status(500).json({
        success: false,
        message: "Gmail is not configured.",
      });
    }

    const [rows] = await db.query(
      "SELECT * FROM contact_messages WHERE id = ?",
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    const customer = rows[0];

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: {
        name: "HomeBite Support",
        address: process.env.GMAIL_USER,
      },
      to: customer.email,
      replyTo: process.env.GMAIL_USER,
      subject: `Re: ${customer.subject}`,
      text: `Hello ${customer.name},

${reply}

Best regards,
HomeBite Support Team`,
    });

    await db.query(
      `UPDATE contact_messages
       SET is_replied = 1,
           replied_at = CURRENT_TIMESTAMP,
           admin_reply = ?
       WHERE id = ?`,
      [reply, id]
    );

    return res.json({
      success: true,
      message: "Reply sent successfully!",
    });
  } catch (error) {
    console.error("Gmail reply error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send email.",
    });
  }
});


// ===============================
// ADMIN OFFER MANAGEMENT
// ===============================

// GET all offers (Active + Inactive)
router.get("/offers", async (req, res) => {
  try {
    const [offers] = await db.query(`
      SELECT
        o.id,
        o.food_id,
        f.name AS food_name,
        f.image_url,
        f.price AS original_price,
        o.discount_price,
        ROUND(
          ((f.price - o.discount_price) / f.price) * 100
        ) AS discount_percentage,
        o.start_date,
        o.end_date,
        o.is_active,
        o.created_at
      FROM offers o
      JOIN foods f ON o.food_id = f.id
      ORDER BY o.created_at DESC
    `);

    res.json(offers);
  } catch (error) {
    console.error("Get offers error:", error);
    res.status(500).json({ message: "Failed to fetch offers" });
  }
});


// ADD new offer
router.post("/offers", async (req, res) => {
  try {
    const { food_id, discount_price, start_date, end_date } = req.body;

    if (!food_id || discount_price === undefined || discount_price === "") {
      return res.status(400).json({
        message: "Food and discount price are required",
      });
    }

    const [foods] = await db.query(
      "SELECT id, price FROM foods WHERE id = ? AND is_available = 1",
      [food_id]
    );

    if (foods.length === 0) {
      return res.status(404).json({ message: "Food not found or unavailable" });
    }

    const discountPrice = Number(discount_price);
    const originalPrice = Number(foods[0].price);

    if (!Number.isFinite(discountPrice) || discountPrice <= 0) {
      return res.status(400).json({
        message: "Please enter a valid discount price",
      });
    }

    if (discountPrice >= originalPrice) {
      return res.status(400).json({
        message: "Discount price must be lower than original price",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM offers WHERE food_id = ?",
      [food_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "This food already has an offer. Please edit the existing offer.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO offers
       (food_id, discount_price, start_date, end_date, is_active)
       VALUES (?, ?, ?, ?, 1)`,
      [
        food_id,
        discountPrice,
        start_date || new Date(),
        end_date || null,
      ]
    );

    res.status(201).json({
      message: "Offer added successfully",
      offerId: result.insertId,
    });
  } catch (error) {
    console.error("Add offer error:", error);
    res.status(500).json({ message: "Failed to add offer" });
  }
});


// UPDATE offer
router.put("/offers/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { discount_price, start_date, end_date } = req.body;

    if (discount_price === undefined || discount_price === "") {
      return res.status(400).json({
        message: "Discount price is required",
      });
    }

    const [offers] = await db.query(
      `SELECT o.id, o.food_id, f.price
       FROM offers o
       JOIN foods f ON o.food_id = f.id
       WHERE o.id = ?`,
      [id]
    );

    if (offers.length === 0) {
      return res.status(404).json({ message: "Offer not found" });
    }

    const discountPrice = Number(discount_price);
    const originalPrice = Number(offers[0].price);

    if (
      !Number.isFinite(discountPrice) ||
      discountPrice <= 0 ||
      discountPrice >= originalPrice
    ) {
      return res.status(400).json({
        message: "Discount price must be positive and lower than original price",
      });
    }

    await db.query(
      `UPDATE offers
       SET discount_price = ?,
           start_date = ?,
           end_date = ?
       WHERE id = ?`,
      [
        discountPrice,
        start_date || new Date(),
        end_date || null,
        id,
      ]
    );

    res.json({ message: "Offer updated successfully" });
  } catch (error) {
    console.error("Update offer error:", error);
    res.status(500).json({ message: "Failed to update offer" });
  }
});


// ACTIVATE / DEACTIVATE offer
router.patch("/offers/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (is_active !== 0 && is_active !== 1 &&
        is_active !== true && is_active !== false) {
      return res.status(400).json({
        message: "Valid offer status is required",
      });
    }

    const [result] = await db.query(
      "UPDATE offers SET is_active = ? WHERE id = ?",
      [is_active ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Offer not found" });
    }

    res.json({
      message: "Offer status updated successfully",
    });
  } catch (error) {
    console.error("Update offer status error:", error);
    res.status(500).json({ message: "Failed to update offer status" });
  }
});


// DELETE offer
router.delete("/offers/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM offers WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Offer not found" });
    }

    res.json({ message: "Offer deleted successfully" });
  } catch (error) {
    console.error("Delete offer error:", error);
    res.status(500).json({ message: "Failed to delete offer" });
  }
});


// ============================================================
// ADMIN CUSTOMER MANAGEMENT
// Add these routes before: module.exports = router;
// ============================================================

// GET: All customers + overview statistics
router.get("/customers", async (req, res) => {
  try {
    
const [statsRows] = await db.query(`
  SELECT
    (SELECT COUNT(*)
     FROM users
     WHERE role = 'customer') AS totalCustomers,

    (SELECT COUNT(*)
     FROM users
     WHERE role = 'customer'
     AND YEAR(created_at) = YEAR(CURRENT_DATE())
     AND MONTH(created_at) = MONTH(CURRENT_DATE())) AS newThisMonth,

    (SELECT COUNT(*)
     FROM users
     WHERE role = 'admin') AS totalAdmins,

    (SELECT COUNT(DISTINCT user_id)
     FROM orders) AS customersWithOrders,

    (SELECT COUNT(*)
     FROM users
     WHERE role = 'customer'
     AND account_status = 'blocked') AS blockedCustomers
`);


   
const [customers] = await db.query(`
  SELECT
    u.id,
    u.name,
    u.email,
    u.phone,
    u.role,
    u.account_status,
    u.created_at,
    COUNT(DISTINCT o.id) AS total_orders,
    COALESCE(SUM(o.total_amount), 0) AS total_spent

  FROM users u

  LEFT JOIN orders o
    ON o.user_id = u.id

  WHERE u.role IN ('customer', 'admin')

  GROUP BY
    u.id,
    u.name,
    u.email,
    u.phone,
    u.role,
    u.account_status,
    u.created_at

  ORDER BY u.created_at DESC, u.id DESC
`);


    return res.json({
      success: true,

stats: {
  totalCustomers: Number(statsRows[0].totalCustomers || 0),
  newThisMonth: Number(statsRows[0].newThisMonth || 0),
  totalAdmins: Number(statsRows[0].totalAdmins || 0),
  customersWithOrders: Number(statsRows[0].customersWithOrders || 0),
  blockedCustomers: Number(statsRows[0].blockedCustomers || 0),
},


      customers,
    });

  } catch (error) {
    console.error("ADMIN CUSTOMERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load customer records.",
    });
  }
});


// GET: Single customer details + addresses + latest orders
router.get("/customers/:id", async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

  // Customer information
const [users] = await db.query(
  `SELECT
     id,
     name,
     email,
     phone,
     role,
     account_status,
     created_at
   FROM users
   WHERE id = ?
   LIMIT 1`,
  [customerId]
);
    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Order statistics
    const [orderStats] = await db.query(
      `SELECT
         COUNT(*) AS total_orders,
         COALESCE(SUM(total_amount), 0) AS total_spent
       FROM orders
       WHERE user_id = ?`,
      [customerId]
    );

    // Saved addresses
    const [addresses] = await db.query(
      `SELECT
         id,
         label,
         recipient_name,
         phone,
         address_line,
         area,
         city,
         postal_code,
         landmark,
         is_default,
         created_at
       FROM customer_addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, created_at DESC`,
      [customerId]
    );

    // Latest 10 orders
    const [orders] = await db.query(
      `SELECT
         id,
         total_amount,
         order_status,
         payment_status,
         created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 10`,
      [customerId]
    );

    return res.json({
      success: true,

      customer: {
        ...users[0],

        total_orders: Number(orderStats[0].total_orders || 0),
        total_spent: Number(orderStats[0].total_spent || 0),

        addresses,
        orders,
      },
    });

  } catch (error) {
    console.error("ADMIN CUSTOMER DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load customer details.",
    });
  }
});


// ============================================================
// PATCH: Block / Unblock Customer
// ============================================================

router.patch("/customers/:id/status", async (req, res) => {
  try {
    const customerId = Number(req.params.id);
    const { account_status } = req.body;

    if (!customerId || !Number.isInteger(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    if (!["active", "blocked"].includes(account_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    // Check customer exists
    const [users] = await db.query(
      "SELECT id, role FROM users WHERE id = ?",
      [customerId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Admin account cannot be blocked from this page
    if (users[0].role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customer accounts can be blocked.",
      });
    }

    await db.query(
      "UPDATE users SET account_status = ? WHERE id = ?",
      [account_status, customerId]
    );

    return res.json({
      success: true,
      message:
        account_status === "blocked"
          ? "Customer has been blocked successfully."
          : "Customer has been unblocked successfully.",
      account_status,
    });

  } catch (error) {
    console.error("CUSTOMER STATUS UPDATE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer status.",
    });
  }
});

module.exports = router;