import mysql from "mysql2/promise";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

async function run() {
  const pool = mysql.createPool(requireEnv("DATABASE_URL"));

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id CHAR(36) NOT NULL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
      email_verified_at DATETIME(6) NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
      UNIQUE KEY users_email_unique (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  // Added after the table already existed in production, so it can't just live in
  // the CREATE TABLE above — this keeps a from-scratch db:init and an upgrade of an
  // existing one both land on the same schema.
  await pool.execute(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at DATETIME(6) NULL AFTER role;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      id CHAR(36) NOT NULL PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at DATETIME(6) NOT NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      UNIQUE KEY sessions_token_hash_unique (token_hash),
      KEY sessions_user_id_index (user_id),
      KEY sessions_expires_at_index (expires_at),
      CONSTRAINT sessions_user_id_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS auth_rate_limits (
      id CHAR(36) NOT NULL PRIMARY KEY,
      bucket VARCHAR(191) NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      window_started_at DATETIME(6) NOT NULL,
      UNIQUE KEY auth_rate_limits_bucket_unique (bucket),
      KEY auth_rate_limits_window_index (window_started_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS password_reset_codes (
      id CHAR(36) NOT NULL PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      code_hash CHAR(64) NOT NULL,
      expires_at DATETIME(6) NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      used_at DATETIME(6) NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      UNIQUE KEY password_reset_codes_code_hash_unique (code_hash),
      KEY password_reset_codes_user_id_index (user_id),
      KEY password_reset_codes_expires_at_index (expires_at),
      CONSTRAINT password_reset_codes_user_id_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS email_verification_codes (
      id CHAR(36) NOT NULL PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      code_hash CHAR(64) NOT NULL,
      expires_at DATETIME(6) NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      used_at DATETIME(6) NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      UNIQUE KEY email_verification_codes_code_hash_unique (code_hash),
      KEY email_verification_codes_user_id_index (user_id),
      KEY email_verification_codes_expires_at_index (expires_at),
      CONSTRAINT email_verification_codes_user_id_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id CHAR(36) NOT NULL PRIMARY KEY,
      slug VARCHAR(191) NOT NULL,
      sku VARCHAR(64) NOT NULL,
      name VARCHAR(255) NOT NULL,
      price_cents INT NOT NULL,
      sizes JSON NOT NULL,
      description TEXT NOT NULL,
      swatch_start VARCHAR(16) NOT NULL,
      swatch_end VARCHAR(16) NOT NULL,
      image_url VARCHAR(512) NULL,
      category VARCHAR(32) NULL,
      position INT NOT NULL DEFAULT 0,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
      UNIQUE KEY products_slug_unique (slug),
      KEY products_position_index (position),
      KEY products_category_index (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  // Added after the products table was already in production, same pattern as
  // the users.email_verified_at migration above.
  await pool.execute(`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(32) NULL AFTER image_url;
  `);
  await pool.execute(`
    ALTER TABLE products ADD INDEX IF NOT EXISTS products_category_index (category);
  `);

  // Uploaded photos live in their own table so the catalog queries that run on
  // every collection page never drag megabytes of image bytes along with them.
  // A product with no row here falls back to products.image_url, which is how
  // the original files under public/images/products are still referenced.
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS product_images (
      product_id CHAR(36) NOT NULL PRIMARY KEY,
      content_type VARCHAR(100) NOT NULL,
      bytes LONGBLOB NOT NULL,
      updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
      CONSTRAINT product_images_product_id_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  // Extra shots shown after the main photo in the product gallery. Kept apart from
  // product_images (one row per product) so the main photo and its upgrade path
  // stay exactly as they were. Rows are never edited, only added or removed, so
  // the id alone is a safe cache key for the image route.
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS product_gallery_images (
      id CHAR(36) NOT NULL PRIMARY KEY,
      product_id CHAR(36) NOT NULL,
      position INT NOT NULL DEFAULT 0,
      content_type VARCHAR(100) NULL,
      bytes LONGBLOB NULL,
      url VARCHAR(1024) NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      KEY product_gallery_images_product_index (product_id, position),
      CONSTRAINT product_gallery_images_product_id_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  // Gallery rows can now carry a URL (image/video hosted on Hostinger file
  // manager, say) instead of bytes — the content_type is derived from the URL
  // when none is stored, and the admin pastes the URL rather than uploading
  // through the server action, which keeps a 25 MB video from hitting the
  // 4.5 MB serverless body cap.
  await pool.execute(`
    ALTER TABLE product_gallery_images
      ADD COLUMN IF NOT EXISTS url VARCHAR(1024) NULL AFTER bytes;
  `);
  await pool.execute(`
    ALTER TABLE product_gallery_images MODIFY COLUMN bytes LONGBLOB NULL;
  `);
  await pool.execute(`
    ALTER TABLE product_gallery_images MODIFY COLUMN content_type VARCHAR(100) NULL;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id CHAR(36) NOT NULL PRIMARY KEY,
      order_number VARCHAR(32) NOT NULL,
      user_id CHAR(36) NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      shipping_address TEXT NOT NULL,
      subtotal_cents INT NOT NULL,
      status VARCHAR(32) NOT NULL,
      payment_status ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
      stripe_session_id VARCHAR(255) NULL,
      placed_at DATETIME(6) NOT NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
      UNIQUE KEY orders_order_number_unique (order_number),
      KEY orders_user_id_index (user_id),
      KEY orders_customer_email_index (customer_email),
      KEY orders_payment_status_index (payment_status),
      CONSTRAINT orders_user_id_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS order_items (
      id CHAR(36) NOT NULL PRIMARY KEY,
      order_id CHAR(36) NOT NULL,
      slug VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      size VARCHAR(100) NOT NULL,
      quantity INT NOT NULL,
      price_cents INT NOT NULL,
      created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      KEY order_items_order_id_index (order_id),
      CONSTRAINT order_items_order_id_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `);

  await pool.end();
  console.log("MySQL schema is ready.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
