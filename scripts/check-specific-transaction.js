require('dotenv').config();
const { ethers } = require("hardhat");

async function main() {
  const provider = new ethers.JsonRpcProvider("https://testnet-rpc.monad.xyz");
  
  // Your transaction hash from the image
  const txHash = "0x3cdd...d6e3"; // You'll need to provide the full hash
  
  console.log("Please provide the full transaction hash to check...");
  console.log("From your image, it looks like: 0x3cdd...d6e3");
  console.log("We need the full hash to check the transaction details.");
  
  // Example of how to check a transaction:
  // const tx = await provider.getTransaction(txHash);
  // const receipt = await provider.getTransactionReceipt(txHash);
  // console.log("Transaction:", tx);
  // console.log("Receipt:", receipt);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
