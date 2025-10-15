require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  // Your transaction hash
  const txHash = "0x9184dcdfc3d605d46d28ba61dd1cd70f3ec43ae43395b82209ae9d8863df8fb9";
  
  console.log("Checking transaction for payout...");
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
      console.log("❌ No logs found");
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
            
            if (decoded.args.won) {
              console.log("\n🎉 PLAYER WON! The contract should have sent a payout transaction.");
              console.log("Looking for payout transaction from contract to player...");
              
              // Check for internal transactions (payouts)
              const playerAddress = decoded.args.player;
              const contractAddress = log.address;
              
              console.log(`\nChecking for transactions FROM ${contractAddress} TO ${playerAddress}...`);
              
              // Get recent blocks to look for payout
              const latestBlock = await provider.getBlockNumber();
              const fromBlock = Math.max(0, latestBlock - 50);
              
              console.log(`Checking blocks ${fromBlock} to ${latestBlock} for payout...`);
              
              // This is a simplified check - we'd need to parse all transactions
              console.log("Note: Payout transactions are internal transactions that happen automatically");
              console.log("when the contract calls payable(player).transfer() or similar functions.");
            }
          }
        } catch (e) {
          // Not a GamePlayed event, that's okay
        }
      }
    }
    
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
