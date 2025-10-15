const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying CoinFlip contract to Monad Testnet...");

  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const coinFlip = await CoinFlip.deploy();

  await coinFlip.waitForDeployment();

  const address = await coinFlip.getAddress();
  console.log("CoinFlip deployed to:", address);

  // Fund the contract with initial balance (1 MONAD)
  console.log("\nFunding contract with 1 MONAD...");
  const tx = await coinFlip.fundContract({ value: ethers.parseEther("1") });
  await tx.wait();
  
  console.log("Contract funded successfully!");
  console.log("\n================================");
  console.log("Contract Address:", address);
  console.log("================================");
  console.log("\nAdd this to your .env file:");
  console.log(`NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS=${address}`);
  console.log("\nNext steps:");
  console.log("1. Copy the contract address above to your .env file");
  console.log("2. Visit https://testnet.monad.xyz to verify your contract");
  console.log("3. Run 'npm run dev' to start playing!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
