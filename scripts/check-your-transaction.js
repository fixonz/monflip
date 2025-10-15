require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  // Your specific transaction hash
  const txHash = "0x3cdd0e24c126a0d735762f7c540fcaf7b86a88a6627a4a189f5087a0142cd6e3";
  
  console.log("Checking your specific transaction...");
  console.log("Transaction hash:", txHash);
  
  try {
    // Get transaction details
    const tx = await provider.getTransaction(txHash);
    const receipt = await provider.getTransactionReceipt(txHash);
    
    console.log("\n=== TRANSACTION DETAILS ===");
    console.log("From:", tx.from);
    console.log("To:", tx.to);
    console.log("Value:", ethers.formatEther(tx.value), "MON");
    console.log("Gas used:", receipt.gasUsed.toString());
    console.log("Status:", receipt.status === 1 ? "SUCCESS" : "FAILED");
    
    console.log("\n=== CONTRACT LOGS ===");
    if (receipt.logs.length === 0) {
      console.log("❌ No logs found - this might indicate the transaction failed or didn't call the contract properly");
    } else {
      console.log(`Found ${receipt.logs.length} log entries:`);
      
      for (let i = 0; i < receipt.logs.length; i++) {
        const log = receipt.logs[i];
        console.log(`\nLog ${i + 1}:`);
        console.log("  Address:", log.address);
        console.log("  Topics:", log.topics);
        console.log("  Data:", log.data);
        
        // Try to decode as GamePlayed event
        try {
          const iface = new ethers.Interface([
            "event GamePlayed(uint256 indexed gameId, address indexed player, uint256 betAmount, bool playerChoice, bool result, bool won, uint256 payout)"
          ]);
          
          const decoded = iface.parseLog({
            topics: log.topics,
            data: log.data
          });
          
          if (decoded) {
            console.log("  🎮 GAME RESULT:");
            console.log("    Game ID:", decoded.args.gameId.toString());
            console.log("    Player:", decoded.args.player);
            console.log("    Bet Amount:", ethers.formatEther(decoded.args.betAmount), "MON");
            console.log("    Player Choice:", decoded.args.playerChoice ? "HEADS" : "TAILS");
            console.log("    Result:", decoded.args.result ? "HEADS" : "TAILS");
            console.log("    Won:", decoded.args.won ? "✅ YES" : "❌ NO");
            console.log("    Payout:", ethers.formatEther(decoded.args.payout), "MON");
          }
        } catch (e) {
          // Not a GamePlayed event, that's okay
        }
      }
    }
    
    // Check if there were any internal transactions (payouts)
    console.log("\n=== CHECKING FOR PAYOUT TRANSACTIONS ===");
    console.log("Looking for transactions FROM the contract TO your address...");
    
    // Get your address from the transaction
    const yourAddress = tx.from;
    const contractAddress = tx.to;
    
    // Check recent blocks for transactions from contract to your address
    const latestBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, latestBlock - 100);
    
    console.log(`Checking blocks ${fromBlock} to ${latestBlock} for payout transactions...`);
    
    // This is a simplified check - in reality we'd need to parse all transactions
    console.log("Note: To fully verify payouts, we'd need to check all transactions in recent blocks");
    console.log("The contract should have sent a payout transaction if you won");
    
  } catch (error) {
    console.error("Error checking transaction:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
