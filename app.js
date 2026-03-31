const readline = require("readline");
// File system module for reading/writing the vault file
const fs = require("fs");
// Crypto module used here for secure random password generation
const crypto = require("crypto");
const { generateSalt, deriveKey, encrypt, decrypt } = require("./crypto");
const { loadDecryptedVault, saveVault, FILE } = require("./vault");

// CLI creation for user interaction
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
// readline.question doesn't support promises by default, so it's wrapped to use async/await
function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

// ===== SETUP =====
async function setup() {
  console.log("=== First Time Setup ===");

  const password = await ask("Create master password: ");

  // Generating a random salt to prevent rainbow table attacks and ensure unique keys even with the same password
  const salt = generateSalt();
  // Derive a strong encryption key from the password + salt
  // This ensures weak passwords are strengthened via PBKDF2
  const key = deriveKey(password, salt);

  // Create an empty vault and encrypt it with the derived key
  const emptyVault = JSON.stringify([]);
  const encryptedVault = encrypt(emptyVault, key);

  // Store salt + encrypted data together
  // Salt is stored in plaintext (this is safe and necessary)
  const vault = {
    salt: salt.toString("hex"),
    ...encryptedVault,
  };

  // write the vault to disk
  fs.writeFileSync(FILE, JSON.stringify(vault, null, 2));

  console.log("Vault created securely.");

  // Return the derived key so the user can continue to use the vault without re-entering the password immediately after setup.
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

  // Convert stored salt (hex string) back into a Buffer
  salt = Buffer.from(vault.salt, "hex");
  // Decrypt the vault data using the derived key into javascript object
  const vaultData = loadDecryptedVault(vault, key);

  console.log("Vault unlocked.");

  await menu(vaultData, key, salt);
}

// ===== LOGIN =====
async function login() {
  const vault = JSON.parse(fs.readFileSync(FILE));

  const password = await ask("Enter master password: ");

  // Extract stored salt
  const salt = Buffer.from(vault.salt, "hex");
  // Derive the key from the entered password and stored salt
  const key = deriveKey(password, salt);

  try {
    // Attempt to decrypt vault
    // If password is wrong → authentication fails (GCM tag mismatch)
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
  // TODO Implement password strength checks (length, character variety, etc.)
  // TODO and provide feedback to the user if the generated password is weak.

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

    // Add the new credential to the vault data array
    vaultData.push({ site, username, password });

    saveVault(vaultData, key, salt);

    console.log("Saved.");
    return menu(vaultData, key, salt);
  }

  if (choice === "2") {
    console.log("\nStored credentials:");
    // Loop through the vault data and print each credential in a readable format
    console.log(vaultData);

    return menu(vaultData, key, salt);
  }

  if (choice === "3") {
    const lengthInput = await ask("Password length (default 16): ");
    // Parse the input length, defaulting to 16 if the input is invalid or empty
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
