require('dotenv').config();

console.log("Checking environment variables...");
console.log("PRIVATE_KEY loaded:", process.env.PRIVATE_KEY ? "Yes (length: " + process.env.PRIVATE_KEY.length + ")" : "No");
console.log("First 10 chars of PRIVATE_KEY:", process.env.PRIVATE_KEY ? process.env.PRIVATE_KEY.substring(0, 10) + "..." : "Not found");

// Test if we can create a wallet
if (process.env.PRIVATE_KEY) {
  try {
    const { ethers } = require("ethers");
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
    console.log("Wallet address:", wallet.address);
  } catch (error) {
    console.log("Error creating wallet:", error.message);
  }
}
