require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  try {
    // Get your wallet address
    const privateKey = process.env.PRIVATE_KEY;
    const wallet = new ethers.Wallet(privateKey, provider);
    const yourAddress = wallet.address;
    
    console.log("Your wallet address:", yourAddress);
    
    // Get the latest block
    const latestBlock = await provider.getBlockNumber();
    console.log("Latest block:", latestBlock);
    
    // Get the latest block details
    const block = await provider.getBlock(latestBlock, true);
    
    // Find transactions from your address to the contract
    const contractAddress = "0xd42A0CB3b81c434e876c4357a17FEa2c33B626e6";
    
    console.log(`\nChecking block ${latestBlock} for your transactions to contract ${contractAddress}...`);
    
    if (block && block.transactions) {
      for (const txHash of block.transactions) {
        try {
          const tx = await provider.getTransaction(txHash);
          if (tx && tx.from === yourAddress && tx.to === contractAddress) {
            console.log(`\n🎮 FOUND YOUR TRANSACTION:`);
            console.log("Hash:", tx.hash);
            console.log("Value:", ethers.formatEther(tx.value), "MON");
            console.log("Block:", latestBlock);
            
            // Get receipt
            const receipt = await provider.getTransactionReceipt(tx.hash);
            
            // Look for GamePlayed event
            for (const log of receipt.logs) {
              try {
                const iface = new ethers.Interface([
                  "event GamePlayed(uint256 indexed gameId, address indexed player, uint256 betAmount, bool playerChoice, bool result, bool won, uint256 payout)"
                ]);
                
                const decoded = iface.parseLog({
                  topics: log.topics,
                  data: log.data
                });
                
                if (decoded.name === 'GamePlayed') {
                  console.log("🎯 GAME RESULT:");
                  console.log("  Game ID:", decoded.args.gameId.toString());
                  console.log("  Player Choice:", decoded.args.playerChoice ? "HEADS" : "TAILS");
                  console.log("  Result:", decoded.args.result ? "HEADS" : "TAILS");
                  console.log("  Won:", decoded.args.won ? "✅ YES" : "❌ NO");
                  console.log("  Payout:", ethers.formatEther(decoded.args.payout), "MON");
                  break;
                }
              } catch (e) {
                // Not a GamePlayed event
              }
            }
            break; // Found the transaction, stop looking
          }
        } catch (e) {
          // Skip this transaction
        }
      }
    }
    
  } catch (error) {
    console.error("Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
