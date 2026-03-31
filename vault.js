const { encrypt, decrypt } = require("./crypto");

const fs = require("fs");

const FILE = "vault.json";

// ===== VAULT HELPERS =====
function loadDecryptedVault(vault, key) {
  const decrypted = decrypt(vault, key);
  return JSON.parse(decrypted);
}

function saveVault(data, key, salt) {
  const encrypted = encrypt(JSON.stringify(data), key);

  const vault = {
    salt: salt.toString("hex"),
    ...encrypted,
  };

  fs.writeFileSync(FILE, JSON.stringify(vault, null, 2));
}

module.exports = { loadDecryptedVault, saveVault, FILE };
