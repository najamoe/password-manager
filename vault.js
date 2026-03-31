const { encrypt, decrypt } = require("./crypto");

const fs = require("fs");

// Constant defining the vault file location
// Keeping this in one place avoids hardcoding paths in multiple files
const FILE = "vault.json";

// ===== VAULT HELPERS =====
// Decrypts the vault and converts it into usable JavaScript data
function loadDecryptedVault(vault, key) {
  // Decrypt the vault using the provided key
  // If the key is wrong or data is corrupted → this will throw an error
  const decrypted = decrypt(vault, key);

  // Convert JSON string back into JavaScript object (array of credentialhttps://chatgpt.com/c/69cc1201-5498-832e-90a9-c66a47824e1ds)
  return JSON.parse(decrypted);
}


// Encrypts and saves the vault to disk
function saveVault(data, key, salt) {
  // Convert vault data (JS object) into JSON string before encryption
  const encrypted = encrypt(JSON.stringify(data), key);

  // Combine salt + encrypted payload into a single object
  // Salt must be stored to allow key derivation on next login
  const vault = {
    salt: salt.toString("hex"),
    ...encrypted,
  };

  // Write vault to file in a readable JSON format
  // null, 2 → pretty printing (useful for debugging, not required for functionality)
  fs.writeFileSync(FILE, JSON.stringify(vault, null, 2));
}

  // Security note:
  // - Entire vault content is encrypted
  // - Only salt is stored in plaintext (safe and necessary)
  // - Key is never stored anywhere

module.exports = { loadDecryptedVault, saveVault, FILE };
