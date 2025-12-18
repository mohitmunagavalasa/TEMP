/**
 * Converts a size in MB to bytes
 * @param {number} mb - Size in megabytes
 * @returns {number} Size in bytes
 */
export function mbToBytes(mb: number, precision?: number): number {
  const sizeInBytes = mb * 1024 * 1024;
  if (precision) {
    return formatWithPrecision(sizeInBytes, precision);
  }
  return sizeInBytes;
}

/**
 * Converts a size in KB to bytes
 * @param {number} kb - Size in kilobytes
 * @returns {number} Size in bytes
 */
export function kbToBytes(kb: number, precision?: number): number {
  const sizeInBytes = kb * 1024;
  if (precision) {
    return formatWithPrecision(sizeInBytes, precision);
  }
  return sizeInBytes;
}

/**
 * Converts bytes to MB
 * @param {number} bytes - Size in bytes
 * @returns {number} Size in MB
 */
export function bytesToMB(bytes: number, precision?: number): number {
  const sizeInMB = bytes / (1024 * 1024);
  if (precision) {
    return formatWithPrecision(sizeInMB, precision);
  }
  return sizeInMB;
}

/**
 * Converts bytes to KB
 * @param {number} bytes - Size in bytes
 * @returns {number} Size in KB
 */
export function bytesToKB(bytes: number, precision?: number): number {
  const sizeInKB = bytes / 1024;
  if (precision) {
    return formatWithPrecision(sizeInKB, precision);
  }
  return sizeInKB;
}

/**
 * Formats size to given precision
 * @param {number} size - Size to format
 * @param {number} precision - decimal precision
 * @returns {number} Formatted size
 */
export function formatWithPrecision(size: number, decimal: number): number {
  return Number(size.toFixed(decimal));
}
