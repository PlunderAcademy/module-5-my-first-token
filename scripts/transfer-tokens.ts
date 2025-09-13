import { network } from "hardhat";
import { formatEther, parseEther } from "viem";

async function main() {
  // Configuration - replace with your values
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const recipientAddress = process.env.RECIPIENT_ADDRESS;
  
  if (!contractAddress || !recipientAddress) {
    console.error("❌ Please provide CONTRACT_ADDRESS and RECIPIENT_ADDRESS environment variables");
    console.log("Usage: CONTRACT_ADDRESS=0x... RECIPIENT_ADDRESS=0x... npm run transfer");
    process.exit(1);
  }

  const networkName = process.env.HARDHAT_NETWORK || "localhost";
  console.log(`Transferring tokens on ${networkName}...`);
  
  try {
    const { viem } = await network.connect({
      network: networkName,
    });

    const publicClient = await viem.getPublicClient();
    const [walletClient] = await viem.getWalletClients();
    
    // Get the contract instance
    const token = await viem.getContractAt("MyFirstToken", contractAddress as `0x${string}`);
    
    // Transfer amount (100 MFT)
    const amount = parseEther("100");
    
    console.log("=== Token Transfer ===");
    console.log(`From: ${walletClient.account.address}`);
    console.log(`To: ${recipientAddress}`);
    console.log(`Amount: ${formatEther(amount)} MFT`);
    
    // Check sender balance
    const senderBalance = await token.read.balanceOf([walletClient.account.address]);
    console.log(`Sender balance: ${formatEther(senderBalance)} MFT`);
    
    if (senderBalance < amount) {
      console.error("❌ Insufficient balance!");
      return;
    }
    
    // Execute transfer
    console.log("\n⏳ Sending transaction...");
    const transferTx = await token.write.transfer([recipientAddress as `0x${string}`, amount]);
    console.log(`Transaction hash: ${transferTx}`);
    
    // Wait for confirmation
    console.log("⏳ Waiting for confirmation...");
    const receipt = await publicClient.waitForTransactionReceipt({ 
      hash: transferTx 
    });
    console.log(`✅ Transfer confirmed in block ${receipt.blockNumber}`);
    console.log(`Gas used: ${receipt.gasUsed}`);
    
    // Show updated balances
    const newSenderBalance = await token.read.balanceOf([walletClient.account.address]);
    const recipientBalance = await token.read.balanceOf([recipientAddress as `0x${string}`]);
    
    console.log("\n📊 Updated Balances:");
    console.log(`Sender: ${formatEther(newSenderBalance)} MFT`);
    console.log(`Recipient: ${formatEther(recipientBalance)} MFT`);
    
    console.log(`\n🔍 View on Explorer:`);
    console.log(`https://testnet.zilliqa.blockscout.com/tx/${transferTx}`);
    
  } catch (error) {
    console.error("❌ Transfer failed:", error);
    process.exit(1);
  }
}

main().catch(console.error);
