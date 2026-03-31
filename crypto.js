const crypto = require("crypto");

function generateSalt() {
  // Generate 16 random bytes (128 bits)
  // Salt ensures that the same password produces different keys
  // This protects against precomputed attacks (rainbow tables)
  return crypto.randomBytes(16);
}

function deriveKey(password, salt) {
  // PBKDF2 (Password-Based Key Derivation Function 2)
  // Turns a human password into a strong cryptographic key
  return crypto.pbkdf2Sync(
    password, // User's master password
    salt, // Unique salt for this vault
    100000, // Number of iterations (slows down brute-force attacks/also slows login)
    32, // Output key length in bytes (32 bytes = 256-bit key)
    "sha256", // Hash function used internally
  );
}

function encrypt(data, key) {
  // Generates a random 12-byte IV(Initialization Vector) for AES-GCM
  const iv = crypto.randomBytes(12);
  // Create a cipher instance using AES-256-GCM (authenticated encryption)
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  // Enctypting the data (vault contents) and concatenating the final block
  // - update() processes the data
  // - final() completes encryption
  const encrypted = Buffer.concat([
    cipher.update(data, "utf8"),
    cipher.final(),
  ]);

  // Authentication tag ensures integrity + authenticity
  // If data is modified → decryption will fail
  const authTag = cipher.getAuthTag();

  // Return everything needed for decryption
  // All values are encoded as hex for JSON storage
  return {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    data: encrypted.toString("hex"),
  };
}

function decrypt(encryptedData, key) {
  // Convert stored hex values back into Buffers
  const iv = Buffer.from(encryptedData.iv, "hex");
  const authTag = Buffer.from(encryptedData.authTag, "hex");
  const data = Buffer.from(encryptedData.data, "hex");

  // Create decipher with same algorithm, key, and IV
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  // Set authentication tag BEFORE finalizing decryption
  decipher.setAuthTag(authTag);

  // Decrypt the data
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);

  return decrypted.toString("utf8");
  // Critical security behavior:
  // - If password (key) is wrong → authTag validation fails
  // - If data is tampered with → authTag validation fails
  // → This is why AES-GCM is powerful (encryption + integrity)
}

module.exports = { generateSalt, deriveKey, encrypt, decrypt };
