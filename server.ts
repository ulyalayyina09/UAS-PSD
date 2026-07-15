import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Mock database in-memory
let orders: any[] = [
  {
    id: "INV-98214",
    customerName: "Rian Permana",
    customerPhone: "08123456789",
    customerEmail: "rian.permana@example.com",
    shippingAddress: "Jl. Merdeka No. 10, Jakarta Pusat, DKI Jakarta 10110",
    items: [
      {
        id: "item-1",
        type: "catalog",
        product: {
          id: "prod-mage",
          name: "Anya Chibi Mage",
          category: "Chibi / Anime",
          baseHeightCm: 10,
          basePricePolos: 95000,
          basePriceFullColor: 195000,
          rating: 4.8,
          tags: ["Anime", "Chibi", "Cute"]
        },
        finishing: "full_color",
        heightCm: 12,
        price: 235000,
        quantity: 1
      }
    ],
    totalAmount: 235000,
    paymentMethod: "qris",
    paymentStatus: "paid",
    status: "printing",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    trackingNumber: "TRK-MGE-7312"
  },
  {
    id: "INV-10385",
    customerName: "Siti Rahma",
    customerPhone: "087711223344",
    customerEmail: "siti.rahma@example.com",
    shippingAddress: "Gang Kelinci IV No. 25, Bandung, Jawa Barat 40111",
    items: [
      {
        id: "item-2",
        type: "catalog",
        product: {
          id: "prod-mecha",
          name: "Mecha G-100 Guardian",
          category: "Sci-Fi / Mecha",
          baseHeightCm: 15,
          basePricePolos: 185000,
          basePriceFullColor: 350000,
          rating: 4.9,
          tags: ["Mecha", "Sci-Fi"]
        },
        finishing: "full_color",
        heightCm: 15,
        price: 350000,
        quantity: 1
      }
    ],
    totalAmount: 350000,
    paymentMethod: "bank_transfer",
    paymentStatus: "paid",
    status: "finishing",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    trackingNumber: "TRK-MCH-8841"
  },
  {
    id: "INV-44129",
    customerName: "Budi Santoso",
    customerPhone: "085299887766",
    customerEmail: "budi.s@example.com",
    shippingAddress: "Ruko Sentosa Blok C3, Surabaya, Jawa Timur 60222",
    items: [
      {
        id: "item-3",
        type: "custom",
        customSpec: {
          customType: "3d_file",
          fileName: "gundam_custom_head.stl",
          description: "Kepala Gundam skala 1:100 dengan detail panel line ekstra.",
          heightCm: 8,
          material: "resin",
          finishing: "polos",
          colorNote: "Bahan resin abu-abu polos saja, tidak perlu cat karena mau saya cat sendiri."
        },
        finishing: "polos",
        heightCm: 8,
        price: 85000,
        quantity: 2
      }
    ],
    totalAmount: 170000,
    paymentMethod: "qris",
    paymentStatus: "unpaid",
    status: "pembayaran",
    createdAt: new Date().toISOString()
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Support large JSON payloads (for base64 custom uploads)
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API endpoints
  
  // Get all orders
  app.get("/api/orders", (req, res) => {
    res.json(orders);
  });

  // Track an order by ID (case-insensitive)
  app.get("/api/orders/:id", (req, res) => {
    const orderId = req.params.id.toUpperCase();
    const order = orders.find(o => o.id === orderId);
    
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: `Pesanan dengan kode ${orderId} tidak ditemukan.` });
    }
  });

  // Create a new order
  app.post("/api/orders", (req, res) => {
    const {
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      items,
      totalAmount,
      paymentMethod,
      notes
    } = req.body;

    if (!customerName || !customerPhone || !customerEmail || !shippingAddress || !items || items.length === 0) {
      return res.status(400).json({ message: "Data pesanan tidak lengkap." });
    }

    // Generate random code e.g. INV-12345
    const invoiceNum = Math.floor(10000 + Math.random() * 90000);
    const orderId = `INV-${invoiceNum}`;

    const newOrder = {
      id: orderId,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      items,
      totalAmount,
      paymentMethod,
      paymentStatus: "unpaid", // All start unpaid
      status: "pembayaran",    // Waiting for payment
      createdAt: new Date().toISOString(),
      notes
    };

    orders.unshift(newOrder); // Add to beginning
    res.status(201).json(newOrder);
  });

  // Simulate payment of an order
  app.post("/api/orders/:id/pay", (req, res) => {
    const orderId = req.params.id.toUpperCase();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex !== -1) {
      orders[orderIndex].paymentStatus = "paid";
      // Advance status from 'pembayaran' (waiting payment) to 'slicing' (design/preparation)
      if (orders[orderIndex].status === "pembayaran") {
        orders[orderIndex].status = "slicing";
      }
      res.json({ success: true, order: orders[orderIndex] });
    } else {
      res.status(404).json({ message: "Pesanan tidak ditemukan." });
    }
  });

  // Update order status (simulating admin/production floor updates)
  app.post("/api/orders/:id/update-status", (req, res) => {
    const orderId = req.params.id.toUpperCase();
    const { status } = req.body;

    const validStatuses = ["pembayaran", "slicing", "printing", "finishing", "packaging", "dikirim", "selesai"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status tidak valid." });
    }

    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
      orders[orderIndex].status = status;
      
      // If marked as paid, make sure payment status is updated
      if (status !== "pembayaran") {
        orders[orderIndex].paymentStatus = "paid";
      }

      // Add a mock tracking number if status becomes 'dikirim' and doesn't have one
      if (status === "dikirim" && !orders[orderIndex].trackingNumber) {
        const trkNum = Math.floor(1000 + Math.random() * 9000);
        const prefix = orders[orderIndex].items[0]?.type === "custom" ? "CST" : "MGE";
        orders[orderIndex].trackingNumber = `TRK-${prefix}-${trkNum}`;
      }

      res.json({ success: true, order: orders[orderIndex] });
    } else {
      res.status(404).json({ message: "Pesanan tidak ditemukan." });
    }
  });

  // Reset database (for demo sandbox)
  app.post("/api/orders/reset", (req, res) => {
    // Keep initial template orders but clear others
    orders = orders.slice(0, 3);
    res.json({ success: true, message: "Database disetel ulang." });
  });


  // Vite middleware setup for Development, Static assets for Production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
