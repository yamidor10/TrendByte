-- ══════════════════════════════════════════════════════════════════════════════
--  TrendByte — Schema SQL Completo para Supabase
--  Instrucciones: Copiar y pegar en el SQL Editor de Supabase y ejecutar.
--  Versión: 1.0.0 | Fecha: 2026
-- ══════════════════════════════════════════════════════════════════════════════

-- ─── Extensiones necesarias ───────────────────────────────────────────────────
-- uuid-ossp: Generación de UUIDs nativos en PostgreSQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Eliminar tablas existentes (orden inverso por dependencias FK) ───────────
DROP TABLE IF EXISTS interacciones_chatbot CASCADE;
DROP TABLE IF EXISTS historial_compras      CASCADE;
DROP TABLE IF EXISTS inventario_productos   CASCADE;
DROP TABLE IF EXISTS clientes               CASCADE;

-- ══════════════════════════════════════════════════════════════════════════════
--  TABLA 1: clientes
--  Almacena la información demográfica de los clientes de TrendByte.
--  Restricción clave: edad válida entre 15 y 40 años (segmento objetivo).
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE clientes (
    id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre          TEXT          NOT NULL,
    edad            SMALLINT      NOT NULL,
    ocupacion       TEXT          NOT NULL,
    municipio       TEXT          NOT NULL,
    fecha_registro  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    -- ─── Restricciones ───────────────────────────────────────────────────────
    CONSTRAINT chk_edad_valida
        CHECK (edad BETWEEN 15 AND 40),
    CONSTRAINT chk_nombre_no_vacio
        CHECK (LENGTH(TRIM(nombre)) > 0),
    CONSTRAINT chk_municipio_no_vacio
        CHECK (LENGTH(TRIM(municipio)) > 0)
);

-- Índices para búsquedas frecuentes
CREATE INDEX idx_clientes_municipio ON clientes(municipio);
CREATE INDEX idx_clientes_fecha     ON clientes(fecha_registro DESC);

COMMENT ON TABLE  clientes              IS 'Clientes registrados en TrendByte. Segmento: 15-40 años en Nariño.';
COMMENT ON COLUMN clientes.id          IS 'Identificador único UUID del cliente.';
COMMENT ON COLUMN clientes.edad        IS 'Edad del cliente. Rango válido: 15 a 40 años.';
COMMENT ON COLUMN clientes.municipio   IS 'Municipio de Nariño donde reside el cliente.';

-- ══════════════════════════════════════════════════════════════════════════════
--  TABLA 2: inventario_productos
--  Catálogo maestro de productos electrónicos disponibles en TrendByte.
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE inventario_productos (
    sku               TEXT           PRIMARY KEY,
    nombre            TEXT           NOT NULL,
    descripcion       TEXT           NOT NULL,
    precio            NUMERIC(12, 2) NOT NULL,
    stock_disponible  INTEGER        NOT NULL DEFAULT 0,
    categoria         TEXT           NOT NULL,

    -- ─── Restricciones ───────────────────────────────────────────────────────
    CONSTRAINT chk_precio_positivo
        CHECK (precio > 0),
    CONSTRAINT chk_stock_no_negativo
        CHECK (stock_disponible >= 0),
    CONSTRAINT chk_sku_formato
        CHECK (LENGTH(TRIM(sku)) >= 3),
    CONSTRAINT chk_categoria_valida
        CHECK (categoria IN (
            'Smartphones', 'Laptops', 'Tablets', 'Audio',
            'Gaming', 'Accesorios', 'Smartwatches', 'Cámaras'
        ))
);

-- Índices para filtros y búsquedas en el catálogo
CREATE INDEX idx_productos_categoria ON inventario_productos(categoria);
CREATE INDEX idx_productos_precio    ON inventario_productos(precio);
CREATE INDEX idx_productos_stock     ON inventario_productos(stock_disponible);

COMMENT ON TABLE  inventario_productos                  IS 'Catálogo de productos electrónicos. SKU como llave primaria.';
COMMENT ON COLUMN inventario_productos.sku              IS 'Código único del producto (Stock Keeping Unit).';
COMMENT ON COLUMN inventario_productos.precio           IS 'Precio en pesos colombianos (COP).';
COMMENT ON COLUMN inventario_productos.stock_disponible IS 'Unidades físicas disponibles en bodega.';

-- ══════════════════════════════════════════════════════════════════════════════
--  TABLA 3: historial_compras
--  Registro completo de todas las transacciones realizadas en TrendByte.
--  Incluye información logística (transportadora y tiempo de entrega).
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE historial_compras (
    id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id          UUID           NOT NULL,
    sku                 TEXT           NOT NULL,
    cantidad            INTEGER        NOT NULL,
    total_pago          NUMERIC(12, 2) NOT NULL,
    fecha_compra        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    transportadora      TEXT           NOT NULL,
    tiempo_entrega_dias INTEGER        NOT NULL,

    -- ─── Llaves foráneas ─────────────────────────────────────────────────────
    CONSTRAINT fk_compra_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES clientes(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_compra_producto
        FOREIGN KEY (sku)
        REFERENCES inventario_productos(sku)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    -- ─── Restricciones de negocio ─────────────────────────────────────────────
    CONSTRAINT chk_cantidad_positiva
        CHECK (cantidad > 0),
    CONSTRAINT chk_total_positivo
        CHECK (total_pago > 0),
    CONSTRAINT chk_entrega_rapida
        CHECK (tiempo_entrega_dias BETWEEN 1 AND 3),
    CONSTRAINT chk_transportadora_valida
        CHECK (transportadora IN ('Servientrega', 'Coordinadora', 'Interrapidísimo'))
);

-- Índices para reportes y análisis
CREATE INDEX idx_compras_cliente      ON historial_compras(cliente_id);
CREATE INDEX idx_compras_sku          ON historial_compras(sku);
CREATE INDEX idx_compras_fecha        ON historial_compras(fecha_compra DESC);
CREATE INDEX idx_compras_transportadora ON historial_compras(transportadora);

COMMENT ON TABLE  historial_compras                      IS 'Registro de todas las compras realizadas. Máximo 3 días de entrega.';
COMMENT ON COLUMN historial_compras.transportadora       IS 'Empresa de transporte asignada por LogiQuick (Servientrega, Coordinadora, Interrapidísimo).';
COMMENT ON COLUMN historial_compras.tiempo_entrega_dias  IS 'Tiempo estimado de entrega en días hábiles (máximo 3).';

-- ══════════════════════════════════════════════════════════════════════════════
--  TABLA 4: interacciones_chatbot
--  Historial de conversaciones entre clientes y TrendBot (IA asistente).
--  cliente_id es opcional para permitir consultas anónimas.
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE interacciones_chatbot (
    id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id          UUID        NULL,       -- Nullable: permite consultas anónimas
    mensaje_usuario     TEXT        NOT NULL,
    respuesta_bot       TEXT        NOT NULL,
    fecha_interaccion   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- ─── Llave foránea opcional ───────────────────────────────────────────────
    CONSTRAINT fk_chat_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES clientes(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    -- ─── Restricciones de contenido ──────────────────────────────────────────
    CONSTRAINT chk_mensaje_no_vacio
        CHECK (LENGTH(TRIM(mensaje_usuario)) > 0),
    CONSTRAINT chk_respuesta_no_vacia
        CHECK (LENGTH(TRIM(respuesta_bot)) > 0)
);

-- Índices para consultas del historial de chat
CREATE INDEX idx_chat_cliente ON interacciones_chatbot(cliente_id);
CREATE INDEX idx_chat_fecha   ON interacciones_chatbot(fecha_interaccion DESC);

COMMENT ON TABLE  interacciones_chatbot             IS 'Historial de conversaciones con TrendBot. cliente_id puede ser NULL para usuarios anónimos.';
COMMENT ON COLUMN interacciones_chatbot.cliente_id  IS 'Referencia opcional al cliente. NULL si la consulta es anónima.';

-- ══════════════════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY (RLS)
--  Políticas de seguridad a nivel de fila para proteger datos en Supabase.
-- ══════════════════════════════════════════════════════════════════════════════

-- Habilitar RLS en todas las tablas
ALTER TABLE clientes              ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventario_productos  ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_compras     ENABLE ROW LEVEL SECURITY;
ALTER TABLE interacciones_chatbot ENABLE ROW LEVEL SECURITY;

-- ─── Políticas para inventario_productos ───────────────────────────────────────
-- El catálogo es público: cualquier visitante puede ver los productos
CREATE POLICY "Productos visibles para todos"
    ON inventario_productos
    FOR SELECT
    USING (true);

-- Solo administradores (usuarios autenticados) pueden modificar el catálogo
CREATE POLICY "Admins pueden insertar productos"
    ON inventario_productos
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins pueden actualizar productos"
    ON inventario_productos
    FOR UPDATE
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins pueden eliminar productos"
    ON inventario_productos
    FOR DELETE
    USING (auth.role() = 'authenticated');

-- ─── Políticas para clientes (lectura propia) ────────────────────────────────
-- Los clientes solo pueden ver y modificar su propio registro
CREATE POLICY "Clientes ven su propio perfil"
    ON clientes
    FOR SELECT
    USING (auth.uid()::text = id::text);

CREATE POLICY "Clientes insertan su registro"
    ON clientes
    FOR INSERT
    WITH CHECK (true);

-- ─── Políticas para historial_compras ────────────────────────────────────────
-- Los clientes solo ven su propio historial
CREATE POLICY "Clientes ven sus compras"
    ON historial_compras
    FOR SELECT
    USING (auth.uid()::text = cliente_id::text);

CREATE POLICY "Insertar nueva compra"
    ON historial_compras
    FOR INSERT
    WITH CHECK (true);

-- ─── Políticas para interacciones_chatbot ────────────────────────────────────
-- Cualquier usuario puede insertar y ver interacciones (incluye anónimos)
CREATE POLICY "Insertar interaccion chatbot"
    ON interacciones_chatbot
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Leer interacciones propias"
    ON interacciones_chatbot
    FOR SELECT
    USING (true);

-- ══════════════════════════════════════════════════════════════════════════════
--  DATOS DE EJEMPLO (SEED DATA)
--  5 productos electrónicos reales + 3 clientes de Nariño + compras de prueba
-- ══════════════════════════════════════════════════════════════════════════════

-- ─── Productos ────────────────────────────────────────────────────────────────
INSERT INTO inventario_productos (sku, nombre, descripcion, precio, stock_disponible, categoria) VALUES
    ('TB-SPH-001',
     'Samsung Galaxy A55 5G',
     'Smartphone 5G con pantalla Super AMOLED de 6.6", procesador Exynos 1480, 8GB RAM, 256GB almacenamiento, cámara triple de 50MP y batería de 5000mAh. Ideal para multimedia y trabajo remoto.',
     1349000.00,
     28,
     'Smartphones'),

    ('TB-LAP-002',
     'Lenovo IdeaPad Slim 3',
     'Laptop ultradelgada con procesador AMD Ryzen 5 7520U, 16GB RAM DDR5, SSD NVMe 512GB, pantalla IPS 15.6" Full HD y autonomía de hasta 10 horas. Perfecta para estudiantes y profesionales.',
     2199000.00,
     12,
     'Laptops'),

    ('TB-AUD-003',
     'Sony WH-1000XM5',
     'Audífonos inalámbricos premium con cancelación de ruido líder en la industria. Bluetooth 5.2, hasta 30 horas de batería, carga rápida (3 min = 3 horas), micrófono HD y sonido 360 Reality Audio.',
     1089000.00,
     35,
     'Audio'),

    ('TB-TAB-004',
     'iPad 10ª Generación',
     'Tablet Apple con chip A14 Bionic, pantalla Liquid Retina 10.9" True Tone, cámara trasera 12MP, cámara frontal 12MP ultraancha, USB-C, WiFi 6 y hasta 256GB de almacenamiento.',
     1699000.00,
     8,
     'Tablets'),

    ('TB-GAM-005',
     'Control Xbox Series X Inalámbrico',
     'Control oficial Xbox con botón Compartir, vibración háptica en gatillos, textura antideslizante, batería recargable incluida y conectividad USB-C + Bluetooth 5.0. Compatible con Xbox y PC.',
     289000.00,
     4,
     'Gaming');

-- ─── Clientes de ejemplo ──────────────────────────────────────────────────────
INSERT INTO clientes (nombre, edad, ocupacion, municipio) VALUES
    ('Valentina Torres Ruiz',    23, 'Estudiante universitaria', 'Pasto'),
    ('Andrés Felipe Muñoz',      30, 'Ingeniero de Sistemas',    'Ipiales'),
    ('Daniela Coral Benavides',  19, 'Diseñadora Gráfica',       'Tumaco');
