const readline = require("readline");
const fs = require("fs");
const crypto = require("crypto");
const { generateSalt, deriveKey, encrypt, decrypt } = require("./crypto");
const { loadDecryptedVault, saveVault, FILE } = require("./vault");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

// ===== START =====
async function start() {
  let key;
  let vault;
  let salt;

  if (!fs.existsSync(FILE)) {
    key = await setup();
    vault = JSON.parse(fs.readFileSync(FILE));
  } else {
    key = await login();
    vault = JSON.parse(fs.readFileSync(FILE));
  }

  salt = Buffer.from(vault.salt, "hex");

  const vaultData = loadDecryptedVault(vault, key);

  console.log("Vault unlocked.");

  await menu(vaultData, key, salt);
}

start();
