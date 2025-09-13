import { network } from "hardhat";
import { formatEther } from "viem";

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const networkName = process.env.HARDHAT_NETWORK || "localhost";
  
  if (!contractAddress) {
    console.error("❌ Please provide CONTRACT_ADDRESS environment variable");
    console.log("Usage: CONTRACT_ADDRESS=0x... npm run stats");
    process.exit(1);
  }

  console.log(`Analyzing token on ${networkName}...`);
  
  try {
    const { viem } = await network.connect({
      network: networkName,
    });

    const [walletClient] = await viem.getWalletClients();
    const token = await viem.getContractAt("MyFirstToken", contractAddress as `0x${string}`);
    
    console.log("📊 My First Token Analytics");
    console.log("============================");
    
    // Basic token info
    console.log("\n🪙 Token Information:");
    const name = await token.read.name();
    const symbol = await token.read.symbol();
    const decimals = await token.read.decimals();
    const totalSupply = await token.read.totalSupply();
    const claimant = await token.read.claimant();
    
    console.log(`Name: ${name}`);
    console.log(`Symbol: ${symbol}`);
    console.log(`Decimals: ${decimals.toString()}`);
    console.log(`Total Supply: ${formatEther(totalSupply)} MFT`);
    console.log(`Claimant: ${claimant}`);
    
    // Contract info
    console.log("\n📋 Contract Information:");
    console.log(`Address: ${contractAddress}`);
    console.log(`Explorer: https://testnet.zilliqa.blockscout.com/address/${contractAddress}`);
    
    // Current user info
    console.log("\n👤 Current User Information:");
    console.log(`Address: ${walletClient.account.address}`);
    const userBalance = await token.read.balanceOf([walletClient.account.address]);
    console.log(`Balance: ${formatEther(userBalance)} MFT`);
    console.log(`Percentage: ${((Number(userBalance) / Number(totalSupply)) * 100).toFixed(2)}%`);
    
    // Claimant info
    console.log("\n🏆 Claimant Information:");
    const claimantBalance = await token.read.balanceOf([claimant]);
    console.log(`Balance: ${formatEther(claimantBalance)} MFT`);
    console.log(`Percentage: ${((Number(claimantBalance) / Number(totalSupply)) * 100).toFixed(2)}%`);
    
    // Distribution summary
    console.log("\n📊 Supply Distribution:");
    const userBalanceFormatted = Number(formatEther(userBalance));
    const claimantBalanceFormatted = Number(formatEther(claimantBalance));
    const totalSupplyFormatted = Number(formatEther(totalSupply));
    const otherBalance = totalSupplyFormatted - userBalanceFormatted - claimantBalanceFormatted;
    
    console.log(`Current User: ${userBalanceFormatted.toLocaleString()} MFT`);
    console.log(`Claimant: ${claimantBalanceFormatted.toLocaleString()} MFT`);
    console.log(`Others: ${otherBalance.toLocaleString()} MFT`);
    console.log(`Total: ${totalSupplyFormatted.toLocaleString()} MFT`);
    
  } catch (error) {
    console.error("❌ Analytics failed:", error);
    process.exit(1);
  }
}

main().catch(console.error);
