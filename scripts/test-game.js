require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS;
  const privateKey = process.env.PRIVATE_KEY;
  
  if (!contractAddress || !privateKey) {
    console.error("Please set NEXT_PUBLIC_COINFLIP_CONTRACT_ADDRESS and PRIVATE_KEY in .env");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  const wallet = new ethers.Wallet(privateKey, provider);
  
  console.log("Testing CoinFlip contract...");
  console.log("Contract address:", contractAddress);
  console.log("Wallet address:", wallet.address);
  
  // Get contract instance
  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const contract = CoinFlip.attach(contractAddress).connect(wallet);
  
  // Check wallet balance
  const balance = await provider.getBalance(wallet.address);
  console.log("Wallet balance:", ethers.formatEther(balance), "MON");
  
  // Check contract balance
  const contractBalance = await provider.getBalance(contractAddress);
  console.log("Contract balance:", ethers.formatEther(contractBalance), "MON");
  
  // Play a game - bet 0.01 MON on HEADS (true)
  const betAmount = ethers.parseEther("0.01");
  const choice = true; // HEADS
  
  console.log("\n🎮 Playing game...");
  console.log("Choice: HEADS (true)");
  console.log("Bet amount: 0.01 MON");
  
  try {
    // Send transaction
    const tx = await contract.play(choice, { value: betAmount });
    console.log("Transaction sent:", tx.hash);
    
    // Wait for transaction to be mined
    console.log("Waiting for transaction to be mined...");
    const receipt = await tx.wait();
    console.log("Transaction confirmed in block:", receipt.blockNumber);
    
    // Look for GamePlayed event
    const gamePlayedEvent = receipt.logs.find(log => {
      try {
        const decoded = contract.interface.parseLog({
          topics: log.topics,
          data: log.data
        });
        return decoded.name === 'GamePlayed';
      } catch {
        return false;
      }
    });
    
    if (gamePlayedEvent) {
      const decoded = contract.interface.parseLog({
        topics: gamePlayedEvent.topics,
        data: gamePlayedEvent.data
      });
      
      console.log("\n🎯 GAME RESULT:");
      console.log("Game ID:", decoded.args.gameId.toString());
      console.log("Player:", decoded.args.player);
      console.log("Bet Amount:", ethers.formatEther(decoded.args.betAmount), "MON");
      console.log("Player Choice:", decoded.args.playerChoice ? "HEADS" : "TAILS");
      console.log("Result:", decoded.args.result ? "HEADS" : "TAILS");
      console.log("Won:", decoded.args.won ? "✅ YES" : "❌ NO");
      console.log("Payout:", ethers.formatEther(decoded.args.payout), "MON");
      
      if (decoded.args.won) {
        console.log("🎉 You won! Check your wallet for the payout transaction.");
      } else {
        console.log("💀 You lost. No payout sent.");
      }
    } else {
      console.log("❌ GamePlayed event not found in transaction logs");
    }
    
    // Check final wallet balance
    const finalBalance = await provider.getBalance(wallet.address);
    console.log("\nFinal wallet balance:", ethers.formatEther(finalBalance), "MON");
    
  } catch (error) {
    console.error("Error playing game:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
