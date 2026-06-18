-- Script SQL pour créer la base de données et les tables
-- À importer dans phpMyAdmin (onglet "Importer" ou "SQL")

CREATE DATABASE IF NOT EXISTS logistique_db;
USE logistique_db;

-- Table des administrateurs
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des commandes/colis
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,          -- N° de suivi
    client_id VARCHAR(50) NOT NULL,      -- N° Unique Client
    customer_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL,
    delivery_address TEXT,               -- Correspond à DeliveryDetails.address
    delivery_neighborhood VARCHAR(255),  -- Correspond à DeliveryDetails.neighborhood
    delivery_landmarks TEXT,             -- Correspond à DeliveryDetails.landmarks
    pickup_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    completion_method VARCHAR(50)
);

-- Insérer quelques administrateurs par défaut (le mot de passe en clair pour commencer localement, 
-- bien qu'en production, il faudrait utiliser bcrypt pour les hasher dans le code Node.js)
INSERT INTO admins (email, password) VALUES 
('admin@admin.com', 'admin123'),
('admin1@admin.com', 'admin'),
('admin2@admin.com', 'admin');

-- Insérer quelques commandes de test
INSERT INTO orders (id, client_id, customer_name, phone, description, status) VALUES 
('PKG-001', 'CLI-1001', 'Jean Dupont', '0991234567', 'Ordinateur portable', 'ARRIVED'),
('PKG-002', 'CLI-1001', 'Jean Dupont', '0991234567', 'Clavier sans fil', 'PENDING'),
('PKG-003', 'CLI-1002', 'Marie Claire', '0819876543', 'Documents importants', 'COMPLETED');
