# Password manager 
## **Node.js CLI** 
### **Written in Javascript**



Technologies 
- Node.js
- Crypto module
- AES-256-GCM for encryption
- PBKDF2 for key derivation

## **Project structure**

```bash
├── app.js
├── crypto.js
├── vault.js
├── README.md
├── vault.json
└── package.json
```
---



## **Design**
>### **Encryption with AES**
>I have used AES-256GCM for vault encryption
>- That gives confidentiality
>- Integrity because tampering is detected with authentication tag

>### **Key Derivation**
>The encryption key is derived from the master password using PBKDF2:
>- Algorithm uses SHA-256
>- It iterates 100,000 times
>- Output length: 256-bit key
>This makes brute-force attacks significantly harder.

>### **Randomness**
>Salt, IV and password generation use random values with:
>- crypto.randomBytes
>- crypto.randomInt

---
**How It Works** <br>
1. User creates a master password
2. A salt is generated <br>
   Prevents identitcal passwords from producing the same key
4. A key is derived using PBKDF2
5. The vault is encrypted using AES-GCM
6. Credentials are stored securely in vault.json

**On login:**
1. The key is derived again <br>
2. The vault is decrypted <br>
If decryption fails &rarr; wrong password

---

# **Setup & Usage** <br>
### Requirements &rarr; Node.js 

---
# **Run the application**
`node app.js` <br>
<br>**First Run:**
- Create a master password <br>

Vault is initialized and encrypted

# **Subsequent Runs**
Enter master password
Access stored credentials

# **Example Usage**
=== Menu ===
1. Add credential
2. View credentials
3. Generate password
4. Exit

# **Afterthought**
### Limitations
- No GUI
- Passwords are visible when its printed in console

### Possible future improvements
- Hide password input
- Add edit/delete functionality
- GUI

---
## **AI Usage**
The code and design were assisted by AI (ChatGPT), including:
- Cryptographic structure guidance
- Code organization
- Documentation

All the code has been reviewed and understood before submission.
Comments were added to the code after commiting, because I walked through the code with chatGPT to get a solid understanding of the code blocks. 
