const readline = require("readline");
const fs = require("fs");
const crypto = require("crypto");


const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}


