-- Script de migracion de SQLite a MySQL (XAMPP / phpMyAdmin)
-- Base: sqlecenario5

DROP DATABASE IF EXISTS sqlecenario5;
CREATE DATABASE sqlecenario5 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sqlecenario5;

-- ----- Tabla Ciudadano -----
CREATE TABLE `Ciudadano` (
  `id_ciudadano` VARCHAR(10) NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `direccion` VARCHAR(150),
  `telefono` VARCHAR(20),
  PRIMARY KEY (`id_ciudadano`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Ciudadano` (`id_ciudadano`, `nombre`, `direccion`, `telefono`) VALUES
  ('C001', 'Juan Perez', 'Kennedy', '3001111111'),
  ('C002', 'Ana Gomez', 'Suba', '3002222222'),
  ('C003', 'Carlos Ruiz', 'Bosa', '3003333333'),
  ('C004', 'Laura Torres', 'Engativa', '3004444444'),
  ('C005', 'Pedro Diaz', 'Fontibon', '3005555555'),
  ('C109', 'vanesa', 'calle esperanza', '3229139027');

-- ----- Tabla Encargado -----
CREATE TABLE `Encargado` (
  `id_encargado` VARCHAR(10) NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `cargo` VARCHAR(50),
  PRIMARY KEY (`id_encargado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Encargado` (`id_encargado`, `nombre`, `cargo`) VALUES
  ('E001', 'Mariana Lopez', 'Supervisora General'),
  ('E002', 'Andres Castro', 'Supervisor de Turno'),
  ('E003', 'Luisa Rojas', 'Coordinadora de Logística'),
  ('E004', 'Jorge Pinto', 'Auxiliar Operativo'),
  ('E005', 'Diana Vargas', 'Administradora de Sede');

-- ----- Tabla Material -----
CREATE TABLE `Material` (
  `id_material` VARCHAR(10) NOT NULL,
  `nombre_material` VARCHAR(100),
  `tipo_material` VARCHAR(50),
  PRIMARY KEY (`id_material`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Material` (`id_material`, `nombre_material`, `tipo_material`) VALUES
  ('M003', 'Papel', 'Reciclable'),
  ('M001', 'Plástico', 'Reciclable'),
  ('M005', 'Metal', 'Reciclable - Peligroso'),
  ('M002', 'Vidrio', 'Reciclable'),
  ('M004', 'Cartón', 'Reciclable');

-- ----- Tabla Punto_Recoleccion -----
CREATE TABLE `Punto_Recoleccion` (
  `id_punto` VARCHAR(10) NOT NULL,
  `nombre_punto` VARCHAR(100),
  `direccion` VARCHAR(150),
  `id_encargado` VARCHAR(10),
  PRIMARY KEY (`id_punto`),
  FOREIGN KEY (`id_encargado`) REFERENCES `Encargado`(`id_encargado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Punto_Recoleccion` (`id_punto`, `nombre_punto`, `direccion`, `id_encargado`) VALUES
  ('P001', 'EcoPunto Norte', 'Usaquén', 'E001'),
  ('P002', 'Centro de Reciclaje Kennedy', 'Kennedy', 'E002'),
  ('P003', 'Punto Verde Suba', 'Suba', 'E003');

-- ----- Tabla Entrega -----
CREATE TABLE `Entrega` (
  `id_entrega` VARCHAR(10) NOT NULL,
  `fecha` DATE,
  `id_ciudadano` VARCHAR(10),
  `id_punto` VARCHAR(10),
  PRIMARY KEY (`id_entrega`),
  FOREIGN KEY (`id_punto`) REFERENCES `Punto_Recoleccion`(`id_punto`),
  FOREIGN KEY (`id_ciudadano`) REFERENCES `Ciudadano`(`id_ciudadano`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Entrega` (`id_entrega`, `fecha`, `id_ciudadano`, `id_punto`) VALUES
  ('E001', '2026-06-09', 'C001', 'P001'),
  ('E002', '2026-06-10', 'C002', 'P002');

-- ----- Tabla Detalle_Entrega -----
CREATE TABLE `Detalle_Entrega` (
  `id_detalle` VARCHAR(10) NOT NULL,
  `id_entrega` VARCHAR(10),
  `id_material` VARCHAR(10),
  `cantidad` DECIMAL(10,2),
  PRIMARY KEY (`id_detalle`),
  FOREIGN KEY (`id_material`) REFERENCES `Material`(`id_material`),
  FOREIGN KEY (`id_entrega`) REFERENCES `Entrega`(`id_entrega`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `Detalle_Entrega` (`id_detalle`, `id_entrega`, `id_material`, `cantidad`) VALUES
  ('D001', 'E001', 'M001', 5.5),
  ('D002', 'E001', 'M002', 12),
  ('D003', 'E002', 'M003', 8.25);
