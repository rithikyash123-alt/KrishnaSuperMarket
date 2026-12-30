// controllers/orderController.js
// Handles Order creation, in-store pickup lifecycle, pickup token generation & verification, and notifications

const prisma = require("../config/db");

// Helper to generate a unique readable Order Number (e.g. SKM-84920)
function generateOrderNumber() {
  const timestampPart = Date.now().toString().slice(-4);
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SKM-${timestampPart}${randomPart}`;
}

// Helper to generate a secure Pickup Coupon/Token (e.g. TOKEN-4829 or KRISHNA-8291)
function generatePickupToken() {
  const prefix = "PICKUP";
  const code = Math.floor(100000 + Math.random() * 900000); // 6-digit code
  return `${prefix}-${code}`;
}

/**
 * Place a new order
 * Method: POST /api/orders (Authenticated Customer)
 * Body format:
 * {
 *   "items": [ { "productId": 1, "quantity": 2 } ],
 *   "paymentMethod": "NET_BANKING" | "CASH_ON_DELIVERY",
 *   "notes": "Optional notes"
 * }
 */
const createOrder = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { items, paymentMethod = "CASH_ON_DELIVERY", notes = "" } = req.body;

    // Validate items array
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Order must contain at least one product item in 'items' array.",
      });
    }

    // Validate payment method
    const normalizedPaymentMethod = paymentMethod.toUpperCase().replace(/\s+/g, "_");
    const allowedPaymentMethods = ["NET_BANKING", "CASH_ON_DELIVERY"];
    const finalPaymentMethod = allowedPaymentMethods.includes(normalizedPaymentMethod)
      ? normalizedPaymentMethod
      : "CASH_ON_DELIVERY";

    // Validate item structure and quantities
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        return res.status(400).json({
          message: "Each item must have a valid 'productId' and a positive 'quantity'.",
        });
      }
    }

    // Extract product IDs
    const productIds = items.map((item) => parseInt(item.productId, 10));

    // Fetch products from database
    const existingProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (existingProducts.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more products in your order do not exist.",
      });
    }

    // Map products by ID for fast lookup
    const productMap = new Map();
    existingProducts.forEach((p) => productMap.set(p.id, p));

    // Calculate total and prepare order item records
    let calculatedTotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = productMap.get(parseInt(item.productId, 10));
      const quantity = parseInt(item.quantity, 10);

      // Verify stock availability
      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product: ${product.name}. Available: ${product.stock}, requested: ${quantity}.`,
        });
      }

      const itemTotal = product.price * quantity;
      calculatedTotal += itemTotal;

      orderItemsData.push({
        productId: product.id,
        quantity: quantity,
        price: product.price,
      });
    }

    const orderNumber = generateOrderNumber();
    const pickupToken = generatePickupToken();
    const paymentStatus = finalPaymentMethod === "NET_BANKING" ? "PAID" : "PAY_ON_PICKUP";

    // Use Prisma transaction to create order, order items, decrement stock, and create initial notification
    const newOrder = await prisma.$transaction(async (tx) => {
      // 1. Create Order
      const order = await tx.order.create({
        data: {
          userId,
          orderNumber,
          pickupToken,
          paymentMethod: finalPaymentMethod,
          paymentStatus,
          total: parseFloat(calculatedTotal.toFixed(2)),
          status: "PLACED",
          notes: notes || null,
        },
      });

      // 2. Create OrderItems linked to this order
      for (const itemData of orderItemsData) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: itemData.productId,
            quantity: itemData.quantity,
            price: itemData.price,
          },
        });

        // 3. Decrement product stock
        await tx.product.update({
          where: { id: itemData.productId },
          data: {
            stock: {
              decrement: itemData.quantity,
            },
          },
        });
      }

      // 4. Create initial notification for the customer
      await tx.notification.create({
        data: {
          userId,
          orderId: order.id,
          title: `Order #${orderNumber} Confirmed! 🛒`,
          message: `Your supermarket order has been received. Our store team is gathering your items. Your in-store Pickup Token is ${pickupToken}.`,
          type: "ORDER_PLACED",
        },
      });

      // Fetch the full order with items and products
      return tx.order.findUnique({
        where: { id: order.id },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      message: "Order placed and confirmed successfully!",
      order: newOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all orders placed by the currently logged-in user
 * Method: GET /api/orders/my-orders (Authenticated Customer)
 */
const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single order details by ID
 * Method: GET /api/orders/:id (Authenticated Customer or Admin)
 */
const getOrderById = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Allow access only if it's the owner of the order or an Admin
    if (order.userId !== req.user.userId && req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Access forbidden. You cannot view another customer's order.",
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all orders in the supermarket
 * Method: GET /api/orders (Admin only)
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const where = {};
    if (status && status !== "ALL") {
      where.status = status.toUpperCase();
    }

    if (search) {
      const trimmedSearch = search.trim();
      where.OR = [
        { orderNumber: { contains: trimmedSearch, mode: "insensitive" } },
        { pickupToken: { contains: trimmedSearch, mode: "insensitive" } },
        { user: { name: { contains: trimmedSearch, mode: "insensitive" } } },
        { user: { email: { contains: trimmedSearch, mode: "insensitive" } } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * Update status of an order
 * Method: PUT /api/orders/:id/status (Admin only)
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const { status, token } = req.body;
    const validStatuses = ["PLACED", "BEING_READIED", "READY_FOR_PICKUP", "DELIVERED", "CANCELLED"];

    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        message: `Invalid status. Valid statuses are: ${validStatuses.join(", ")}`,
      });
    }

    const newStatus = status.toUpperCase();

    // Fetch existing order to check current state and pickup token
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Special validation for DELIVERED: Must verify Pickup Token
    if (newStatus === "DELIVERED") {
      if (!token) {
        return res.status(400).json({
          message: "Customer's Pickup Token/Coupon is required to mark order as Delivered.",
        });
      }

      const inputTokenClean = token.trim().toUpperCase();
      const actualTokenClean = (existingOrder.pickupToken || "").trim().toUpperCase();

      if (inputTokenClean !== actualTokenClean) {
        return res.status(400).json({
          message: `Invalid Pickup Token. Customer provided '${token}', which does not match this order's registered pickup pass.`,
        });
      }
    }

    const updateData = {
      status: newStatus,
    };

    if (newStatus === "READY_FOR_PICKUP") {
      updateData.readiedAt = new Date();
    } else if (newStatus === "DELIVERED") {
      updateData.deliveredAt = new Date();
      updateData.paymentStatus = "PAID";
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: updateData,
        include: {
          items: {
            include: {
              product: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Send notification based on new status
      if (newStatus === "READY_FOR_PICKUP") {
        await tx.notification.create({
          data: {
            userId: existingOrder.userId,
            orderId: order.id,
            title: "Items Ready for Pickup! 🛍️",
            message: `Your Order #${existingOrder.orderNumber} has been gathered and packed at Sri Krishna Super Market! Show your Pickup Token: ${existingOrder.pickupToken} at the counter.`,
            type: "READY_FOR_PICKUP",
          },
        });
      } else if (newStatus === "DELIVERED") {
        await tx.notification.create({
          data: {
            userId: existingOrder.userId,
            orderId: order.id,
            title: "Order Handed Over & Delivered! 🎉",
            message: `Your Order #${existingOrder.orderNumber} has been successfully verified and collected. Thank you for visiting Sri Krishna Super Market!`,
            type: "DELIVERED",
          },
        });
      }

      return order;
    });

    return res.status(200).json({
      message: `Order status updated to ${newStatus} successfully!`,
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify customer pickup token and complete delivery
 * Method: POST /api/orders/:id/verify-pickup (Admin only)
 * Body: { token: "PICKUP-XXXXXX" }
 */
const verifyPickupAndDeliver = async (req, res, next) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    if (isNaN(orderId)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const { token } = req.body;
    if (!token) {
      return res.status(400).json({
        message: "Please enter the customer's Pickup Token/Coupon code.",
      });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const inputTokenClean = token.trim().toUpperCase();
    const actualTokenClean = (order.pickupToken || "").trim().toUpperCase();

    if (inputTokenClean !== actualTokenClean) {
      return res.status(400).json({
        message: `Pickup Token verification failed. The entered token '${token}' does not match order #${order.orderNumber}.`,
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const completed = await tx.order.update({
        where: { id: orderId },
        data: {
          status: "DELIVERED",
          deliveredAt: new Date(),
          paymentStatus: "PAID",
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      // Create notification
      await tx.notification.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          title: "Order Collected & Delivered! 🎉",
          message: `Your Order #${order.orderNumber} has been verified and picked up at Sri Krishna Super Market. Enjoy your fresh groceries!`,
          type: "DELIVERED",
        },
      });

      return completed;
    });

    return res.status(200).json({
      message: `Pickup Token verified successfully! Order #${order.orderNumber} is marked as Delivered.`,
      order: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  verifyPickupAndDeliver,
};
