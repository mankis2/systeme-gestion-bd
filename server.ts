import express from "express";
import path from "path";
import mysql from "mysql2/promise";
import cors from "cors";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Configuration de la connexion MySQL
  let db: mysql.Connection | null = null;
  try {
    if (process.env.DB_HOST) {
      db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'logistique_db',
      });
      console.log('✅ Connecté à MySQL avec succès !');
    } else {
      console.log('⚠️ Aucune configuration MySQL trouvée (DB_HOST manquant). Le backend fonctionnera en mode simulation.');
    }
  } catch (error) {
    console.error('❌ Erreur de connexion à MySQL:', error);
    console.log('⚠️ Le serveur continue de tourner mais les appels API échoueront.');
  }

  // Routes API
  
  // 1. Authentification Admin
  app.post('/api/auth/admin', async (req, res) => {
    const { email, password } = req.body;
    if (!db) return res.status(503).json({ error: 'Database unavailable' });

    try {
      const [rows]: any = await db.execute('SELECT * FROM admins WHERE email = ? AND password = ?', [email, password]);
      if (rows.length > 0) {
        res.json({ success: true, user: rows[0] });
      } else {
        res.status(401).json({ error: 'Identifiants incorrects' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  // 2. Récupérer toutes les commandes
  app.get('/api/orders', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable' });
    try {
      const [rows]: any = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
      // Transformer snake_case en camelCase pour React
      const orders = rows.map((row: any) => ({
        id: row.id,
        clientId: row.client_id,
        customerName: row.customer_name,
        phone: row.phone,
        description: row.description,
        status: row.status,
        deliveryDetails: row.delivery_address ? {
          address: row.delivery_address,
          neighborhood: row.delivery_neighborhood,
          landmarks: row.delivery_landmarks
        } : undefined,
        pickupCode: row.pickup_code,
        createdAt: row.created_at,
        completedAt: row.completed_at,
        completionMethod: row.completion_method
      }));
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  // 3. Ajouter une commande
  app.post('/api/orders', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable' });
    const { id, clientId, customerName, phone, description, status } = req.body;
    try {
      await db.execute(
        'INSERT INTO orders (id, client_id, customer_name, phone, description, status) VALUES (?, ?, ?, ?, ?, ?)',
        [id, clientId, customerName, phone, description, status]
      );
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'ajout' });
    }
  });

  // Intégration du middleware Vite pour le frontend
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
