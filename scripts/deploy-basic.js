require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying CoinFlip contract to Monad Testnet...");

  // Get the deployer account
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  console.log("Deploying with account:", deployer.address);
  
  // Check balance
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "MONAD");

  // Deploy the contract
  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  console.log("Deploying contract...");
  
  const coinFlip = await CoinFlip.connect(deployer).deploy();
  await coinFlip.waitForDeployment();

  const address = await coinFlip.getAddress();
  console.log("✅ CoinFlip deployed to:", address);
  
  console.log("\n================================");
  console.log("Contract Address:", address);
  console.log("================================");
  console.log("\nAdd this to your .env file:");
  console.log(`NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=${address}`);
  console.log("\nNext steps:");
  console.log("1. Copy the contract address above to your .env file");
  console.log("2. Fund the contract with MONAD tokens so it can pay winners");
  console.log("3. Run 'npm run dev' to start playing!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
