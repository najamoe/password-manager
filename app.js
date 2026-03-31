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


// ===== SETUP =====
async function setup() {
  console.log("=== First Time Setup ===");

  const password = await ask("Create master password: ");

  const salt = generateSalt();
  const key = deriveKey(password, salt);

  const emptyVault = JSON.stringify([]);
  const encryptedVault = encrypt(emptyVault, key);

  const vault = {
    salt: salt.toString("hex"),
    ...encryptedVault,
  };

  fs.writeFileSync(FILE, JSON.stringify(vault, null, 2));

  console.log("Vault created securely.");
  return key;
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

// ===== LOGIN =====
async function login() {
  const vault = JSON.parse(fs.readFileSync(FILE));

  const password = await ask("Enter master password: ");
  const salt = Buffer.from(vault.salt, "hex");
  const key = deriveKey(password, salt);

  try {
    decrypt(vault, key);
    console.log("Login successful.");
    return key;
  } catch {
    console.log("Wrong password.");
    process.exit(1);
  }
}

function generatePassword(length = 16) {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

  let password = "";
  for (let i = 0; i < length; i++) {
    const index = crypto.randomInt(0, chars.length);
    password += chars[index];
  }

  return password;
}
// ===== MENU =====
async function menu(vaultData, key, salt) {
  console.log("\n=== Menu ===");
  console.log("1. Add credential");
  console.log("2. View credentials");
  console.log("3. Generate password");
  console.log("4. Exit");

  const choice = await ask("Choose: ");

  if (choice === "1") {
    const site = await ask("Site: ");
    const username = await ask("Username: ");
    const password = await ask("Password: ");

    vaultData.push({ site, username, password });

    saveVault(vaultData, key, salt);

    console.log("Saved.");
    return menu(vaultData, key, salt);
  }

  if (choice === "2") {
    console.log("\nStored credentials:");
    console.log(vaultData);

    return menu(vaultData, key, salt);
  }

  if (choice === "3") {
    const lengthInput = await ask("Password length (default 16): ");
    const length = parseInt(lengthInput) || 16;

    const newPassword = generatePassword(length);

    console.log("Generated password:", newPassword);

    return menu(vaultData, key, salt);
  }

  if (choice === "4") {
    console.log("Goodbye");
    rl.close();
    return;
  }

  console.log("Invalid choice");
  return menu(vaultData, key, salt);
}

start();
