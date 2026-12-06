-- WarmPaws schema. Run: mysql -u root -p < db/schema.sql
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS warmpaws CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE warmpaws;

DROP TABLE IF EXISTS adoptionRequests;
DROP TABLE IF EXISTS animals;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS shelters;

CREATE TABLE shelters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  city VARCHAR(60) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  city VARCHAR(60) NOT NULL,
  role ENUM('adopter', 'admin') NOT NULL DEFAULT 'adopter'
);

CREATE TABLE animals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  species VARCHAR(30) NOT NULL,
  breed VARCHAR(60) NOT NULL,
  ageYears INT NOT NULL,
  gender VARCHAR(10) NOT NULL,
  size VARCHAR(20) NOT NULL,
  status ENUM('available', 'adopted') NOT NULL DEFAULT 'available',
  shelterId INT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (shelterId) REFERENCES shelters(id)
);

CREATE TABLE adoptionRequests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  animalId INT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  requestDate DATE NOT NULL,
  message VARCHAR(500) NOT NULL DEFAULT '',
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (animalId) REFERENCES animals(id)
);
