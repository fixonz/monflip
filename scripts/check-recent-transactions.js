require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS;
  
  if (!contractAddress) {
    console.error("Please set NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS in .env");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  console.log("Checking recent transactions from contract...");
  console.log("Contract address:", contractAddress);
  
  try {
    // Get the latest block number
    const latestBlock = await provider.getBlockNumber();
    console.log("Latest block:", latestBlock);
    
    // Check last 100 blocks for transactions from the contract
    const fromBlock = Math.max(0, latestBlock - 100);
    
    console.log(`Checking blocks ${fromBlock} to ${latestBlock}...`);
    
    // Get all transactions from the contract in recent blocks
    const filter = {
      fromBlock: fromBlock,
      toBlock: latestBlock,
      from: contractAddress
    };
    
    const logs = await provider.getLogs(filter);
    
    if (logs.length === 0) {
      console.log("No recent transactions found from the contract");
    } else {
      console.log(`Found ${logs.length} recent transactions from contract:`);
      
      for (const log of logs) {
        const tx = await provider.getTransaction(log.transactionHash);
        if (tx) {
          console.log(`- TX: ${log.transactionHash}`);
          console.log(`  To: ${tx.to}`);
          console.log(`  Value: ${ethers.formatEther(tx.value)} MON`);
          console.log(`  Block: ${log.blockNumber}`);
        }
      }
    }
    
  } catch (error) {
    console.error("Error checking transactions:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
