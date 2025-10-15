require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  console.log("Funding CoinFlip contract...");

  // Get the deployer account
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  console.log("Funding with account:", deployer.address);
  
  // Check balance
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "MONAD");

  // Contract address
  const contractAddress = "0xd42A0CB3b81c434e876c4357a17FEa2c33B626e6";
  console.log("Contract address:", contractAddress);

  // Get contract instance
  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const coinFlip = CoinFlip.connect(deployer).attach(contractAddress);

  // Fund with 0.5 MONAD (enough for several games)
  const fundingAmount = ethers.parseEther("0.5");
  console.log("Funding contract with:", ethers.formatEther(fundingAmount), "MONAD");

  const tx = await coinFlip.fundContract({ value: fundingAmount });
  console.log("Transaction hash:", tx.hash);
  
  await tx.wait();
  console.log("✅ Contract funded successfully!");
  
  // Check contract balance
  const contractBalance = await provider.getBalance(contractAddress);
  console.log("Contract balance:", ethers.formatEther(contractBalance), "MONAD");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Funding failed:", error);
    process.exit(1);
  });
