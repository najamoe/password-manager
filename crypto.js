const crypto = require("crypto");

function generateSalt() {
  return crypto.randomBytes(16);
}

function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256");
}
