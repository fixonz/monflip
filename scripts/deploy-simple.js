const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying CoinFlip contract to Monad Testnet...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const coinFlip = await CoinFlip.deploy();

  await coinFlip.waitForDeployment();

  const address = await coinFlip.getAddress();
  console.log("CoinFlip deployed to:", address);
  console.log("\n================================");
  console.log("Contract Address:", address);
  console.log("================================");
  console.log("\nAdd this to your .env file:");
  console.log(`NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
