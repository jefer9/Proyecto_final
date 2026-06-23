-- ============================================================
-- Procedimientos almacenados para la base sqlecenario5 (MySQL)
-- Ejecutar DESPUÉS de importar mysql_sqlecenario5.sql
-- ============================================================
USE sqlecenario5;

-- ------------------------------------------------------------
-- 1) Registrar una entrega completa (cabecera + 1 detalle)
--    en una sola operación atómica (transacción).
--    Es el equivalente típico de un "stored procedure" de negocio.
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_registrar_entrega;

DELIMITER $$
CREATE PROCEDURE sp_registrar_entrega (
    IN p_id_entrega   VARCHAR(10),
    IN p_fecha        DATE,
    IN p_id_ciudadano VARCHAR(10),
    IN p_id_punto     VARCHAR(10),
    IN p_id_detalle   VARCHAR(10),
    IN p_id_material  VARCHAR(10),
    IN p_cantidad     DECIMAL(10,2)
)
BEGIN
    -- Si algo falla, deshace todo (no deja una entrega a medias).
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
        INSERT INTO Entrega (id_entrega, fecha, id_ciudadano, id_punto)
        VALUES (p_id_entrega, p_fecha, p_id_ciudadano, p_id_punto);

        INSERT INTO Detalle_Entrega (id_detalle, id_entrega, id_material, cantidad)
        VALUES (p_id_detalle, p_id_entrega, p_id_material, p_cantidad);
    COMMIT;
END$$
DELIMITER ;

-- ------------------------------------------------------------
-- 2) Reporte: total de material entregado por un ciudadano,
--    agrupado por tipo de material.
-- ------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_total_por_ciudadano;

DELIMITER $$
CREATE PROCEDURE sp_total_por_ciudadano (
    IN p_id_ciudadano VARCHAR(10)
)
BEGIN
    SELECT  c.nombre              AS ciudadano,
            m.nombre_material     AS material,
            SUM(d.cantidad)       AS total_entregado
    FROM Entrega e
    JOIN Ciudadano c        ON c.id_ciudadano = e.id_ciudadano
    JOIN Detalle_Entrega d  ON d.id_entrega   = e.id_entrega
    JOIN Material m         ON m.id_material  = d.id_material
    -- COLLATE evita el "Illegal mix of collations": los parámetros del
    -- procedimiento usan el collation por defecto del servidor y las columnas
    -- el de la base, así que forzamos uno común en la comparación.
    WHERE e.id_ciudadano = p_id_ciudadano COLLATE utf8mb4_unicode_ci
    GROUP BY c.nombre, m.nombre_material;
END$$
DELIMITER ;

-- ============================================================
-- CÓMO PROBARLOS (ejecuta estas líneas en la pestaña SQL):
-- ============================================================
-- Registrar una entrega nueva con un detalle:
--   CALL sp_registrar_entrega('E003', '2026-06-22', 'C003', 'P003',
--                             'D004', 'M004', 10.00);
--
-- Ver el total entregado por un ciudadano:
--   CALL sp_total_por_ciudadano('C001');
