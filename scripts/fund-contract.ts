import { ethers } from "hardhat";

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS;
  
  if (!contractAddress) {
    console.error("Please set NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS in .env");
    process.exit(1);
  }

  console.log("Funding contract at:", contractAddress);

  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const coinFlip = CoinFlip.attach(contractAddress);

  // Fund with 1 MONAD
  const tx = await coinFlip.fundContract({ value: ethers.parseEther("1") });
  await tx.wait();

  console.log("Contract funded with 1 MONAD!");
  
  const balance = await coinFlip.getContractBalance();
  console.log("New contract balance:", ethers.formatEther(balance), "MONAD");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

