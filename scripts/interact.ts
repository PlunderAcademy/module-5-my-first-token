import { network } from "hardhat";
import { formatEther } from "viem";

async function main() {
  // Get contract address from environment variable or use default
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const networkName = process.env.HARDHAT_NETWORK || "localhost";
  
  if (!contractAddress) {
    console.error("❌ Please provide CONTRACT_ADDRESS environment variable");
    console.log("Usage: CONTRACT_ADDRESS=0x... npm run interact");
    process.exit(1);
  }

  console.log(`Interacting with MyFirstToken on ${networkName}...`);
  console.log("Contract address:", contractAddress);
  
  try {
    const { viem } = await network.connect({
      network: networkName,
    });

    const publicClient = await viem.getPublicClient();
    const [walletClient] = await viem.getWalletClients();
    
    console.log("Using account:", walletClient.account.address);
    
    // Show network info
    const chainId = await publicClient.getChainId();
    console.log("Network:", networkName);
    console.log("Chain ID:", chainId);
    
    // Get the contract instance using viem
    const token = await viem.getContractAt("MyFirstToken", contractAddress as `0x${string}`);
    
    // Get contract info
    console.log("\n=== Token Information ===");
    const name = await token.read.name();
    const symbol = await token.read.symbol();
    const decimals = await token.read.decimals();
    const totalSupply = await token.read.totalSupply();
    const claimant = await token.read.claimant();
    
    console.log("Token Name:", name);
    console.log("Token Symbol:", symbol);
    console.log("Decimals:", decimals.toString());
    console.log("Total Supply:", formatEther(totalSupply), "tokens");
    console.log("Claimant Address:", claimant);
    
    // Get current user info
    console.log("\n=== Current User Information ===");
    console.log("User Address:", walletClient.account.address);
    const userBalance = await token.read.balanceOf([walletClient.account.address]);
    console.log("User Balance:", formatEther(userBalance), "tokens");
    
    // Get claimant balance
    console.log("\n=== Claimant Information ===");
    const claimantBalance = await token.read.balanceOf([claimant]);
    console.log("Claimant Balance:", formatEther(claimantBalance), "tokens");
    
    // Show total supply distribution
    console.log("\n=== Supply Distribution ===");
    const totalSupplyFormatted = Number(formatEther(totalSupply));
    const userBalanceFormatted = Number(formatEther(userBalance));
    const claimantBalanceFormatted = Number(formatEther(claimantBalance));
    const otherBalance = totalSupplyFormatted - userBalanceFormatted - claimantBalanceFormatted;
    
    console.log("Current User:", userBalanceFormatted.toLocaleString(), "tokens");
    console.log("Claimant:", claimantBalanceFormatted.toLocaleString(), "tokens");
    console.log("Others/Distributed:", otherBalance.toLocaleString(), "tokens");
    console.log("Total:", totalSupplyFormatted.toLocaleString(), "tokens");
    
    console.log("\n✅ Contract interaction completed successfully!");
    
  } catch (error) {
    console.error("❌ Interaction failed:", error);
    process.exit(1);
  }
}

main().catch(console.error);
