require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  console.log("Checking the latest transaction from your wallet...");
  
  try {
    // Get your wallet address from the .env
    const privateKey = process.env.PRIVATE_KEY;
    if (!privateKey) {
      console.error("Please set PRIVATE_KEY in .env");
      process.exit(1);
    }
    
    const wallet = new ethers.Wallet(privateKey, provider);
    const yourAddress = wallet.address;
    
    console.log("Your wallet address:", yourAddress);
    
    // Get the latest block
    const latestBlock = await provider.getBlockNumber();
    console.log("Latest block:", latestBlock);
    
    // Check recent blocks for transactions from your address
    const fromBlock = Math.max(0, latestBlock - 20);
    console.log(`Checking blocks ${fromBlock} to ${latestBlock} for your transactions...`);
    
    // Get all transactions from your address in recent blocks
    const filter = {
      fromBlock: fromBlock,
      toBlock: latestBlock,
      from: yourAddress
    };
    
    const logs = await provider.getLogs(filter);
    
    if (logs.length === 0) {
      console.log("No recent transactions found from your address");
    } else {
      console.log(`Found ${logs.length} recent transactions from your address:`);
      
      for (const log of logs) {
        const tx = await provider.getTransaction(log.transactionHash);
        if (tx && tx.to === "0xd42A0CB3b81c434e876c4357a17FEa2c33B626e6") { // CoinFlip contract
          console.log(`\n🎮 COINFLIP TRANSACTION FOUND:`);
          console.log("Transaction hash:", log.transactionHash);
          console.log("Block:", log.blockNumber);
          console.log("Value:", ethers.formatEther(tx.value), "MON");
          
          // Get transaction receipt to check for GamePlayed event
          const receipt = await provider.getTransactionReceipt(log.transactionHash);
          
          // Look for GamePlayed event
          const gamePlayedEvent = receipt.logs.find(log => {
            try {
              const iface = new ethers.Interface([
                "event GamePlayed(uint256 indexed gameId, address indexed player, uint256 betAmount, bool playerChoice, bool result, bool won, uint256 payout)"
              ]);
              
              const decoded = iface.parseLog({
                topics: log.topics,
                data: log.data
              });
              return decoded.name === 'GamePlayed';
            } catch {
              return false;
            }
          });
          
          if (gamePlayedEvent) {
            const iface = new ethers.Interface([
              "event GamePlayed(uint256 indexed gameId, address indexed player, uint256 betAmount, bool playerChoice, bool result, bool won, uint256 payout)"
            ]);
            
            const decoded = iface.parseLog({
              topics: gamePlayedEvent.topics,
              data: gamePlayedEvent.data
            });
            
            console.log("🎯 GAME RESULT:");
            console.log("  Game ID:", decoded.args.gameId.toString());
            console.log("  Player Choice:", decoded.args.playerChoice ? "HEADS" : "TAILS");
            console.log("  Result:", decoded.args.result ? "HEADS" : "TAILS");
            console.log("  Won:", decoded.args.won ? "✅ YES" : "❌ NO");
            console.log("  Payout:", ethers.formatEther(decoded.args.payout), "MON");
          }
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
