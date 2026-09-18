-- Creates environment-specific databases on first MySQL container startup
CREATE DATABASE IF NOT EXISTS gah_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gah_staging CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS gah_production CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON gah_dev.* TO 'gah'@'%';
GRANT ALL PRIVILEGES ON gah_staging.* TO 'gah'@'%';
GRANT ALL PRIVILEGES ON gah_production.* TO 'gah'@'%';
FLUSH PRIVILEGES;
