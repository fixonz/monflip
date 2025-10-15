require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS;
  
  if (!contractAddress) {
    console.error("Please set NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS in .env");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  console.log("Checking contract balance...");
  console.log("Contract address:", contractAddress);
  
  const balance = await provider.getBalance(contractAddress);
  console.log("Contract balance:", ethers.formatEther(balance), "MON");
  
  // Check if contract has enough for a 0.01 MON bet (needs 0.02 MON to pay out)
  const minRequired = ethers.parseEther("0.02");
  if (balance >= minRequired) {
    console.log("✅ Contract has sufficient funds for payouts");
  } else {
    console.log("❌ Contract has insufficient funds for payouts");
    console.log("Need at least 0.02 MON, but contract has", ethers.formatEther(balance), "MON");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
