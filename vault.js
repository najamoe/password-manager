const { encrypt, decrypt } = require("./crypto");

const fs = require("fs");

const FILE = "vault.json";

// ===== VAULT HELPERS =====
function loadDecryptedVault(vault, key) {
  const decrypted = decrypt(vault, key);
  return JSON.parse(decrypted);
}