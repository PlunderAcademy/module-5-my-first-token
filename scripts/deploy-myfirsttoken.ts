import { network } from "hardhat";

// Get the current network name from Hardhat runtime
const networkName = process.env.HARDHAT_NETWORK || "localhost";
console.log(`Deploying MyFirstToken contract to ${networkName}...`);

const { viem } = await network.connect({
  network: networkName,
});

const publicClient = await viem.getPublicClient();
const walletClients = await viem.getWalletClients();
const [walletClient] = walletClients;

async function main() {
  try {
    
  // Use second wallet as claimant if available, otherwise use a default address or the same wallet
  const claimantAddress = (process.env.CLAIMANT_ADDRESS || 
                         (walletClients.length > 1 ? walletClients[1].account.address : walletClient.account.address)) as `0x${string}`;
  
  console.log("Deploying from account:", walletClient.account.address);
  console.log("Claimant will be:", claimantAddress);
  
  // Show network info
  const chainId = await publicClient.getChainId();
  console.log("Network:", networkName);
  console.log("Chain ID:", chainId);
    
  // Deploy MyFirstToken with claimant address
  console.log("Deploying MyFirstToken...");
  
  // Deploy contract and capture transaction hash
  const deploymentTx = await walletClient.deployContract({
    abi: (await import("../artifacts/contracts/MyFirstToken.sol/MyFirstToken.json")).abi,
    bytecode: (await import("../artifacts/contracts/MyFirstToken.sol/MyFirstToken.json")).bytecode as `0x${string}`,
    args: [claimantAddress],
  });
  
  console.log("⏳ Deployment transaction submitted...");
  console.log("Deployment transaction hash:", deploymentTx);
  
  // Wait for transaction receipt to get contract address
  const receipt = await publicClient.waitForTransactionReceipt({ 
    hash: deploymentTx 
  });
  
  const contractAddress = receipt.contractAddress!;
  console.log("✅ MyFirstToken deployed to:", contractAddress);
  
  // Create contract instance for interaction
  const token = await viem.getContractAt("MyFirstToken", contractAddress);
  
  // Display the transaction ID for training portal submission
  console.log("\n🎯 Transaction ID to submit for your Achievement! -", deploymentTx);
  
  // Wait longer for deployment to be fully activated on Zilliqa testnet
  console.log("\n⏳ Waiting for contract activation...");
  await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
  
  // Verify deployment by checking basic properties (with error handling)
  console.log("\n📋 Verifying deployment...");
  try {
    const name = await token.read.name();
    const symbol = await token.read.symbol();
    const decimals = await token.read.decimals();
    const totalSupply = await token.read.totalSupply();
    const claimant = await token.read.claimant();
    const deployerBalance = await token.read.balanceOf([walletClient.account.address]);
    
    console.log("Token name:", name);
    console.log("Token symbol:", symbol);
    console.log("Decimals:", decimals.toString());
    console.log("Total supply:", (Number(totalSupply) / 1e18).toLocaleString(), "tokens");
    console.log("Claimant address:", claimant);
    console.log("Deployer balance:", (Number(deployerBalance) / 1e18).toLocaleString(), "tokens");
  } catch (verificationError) {
    console.log("⚠️  Contract verification failed (contract may need more time to activate)");
    console.log("This is normal on some networks. The contract was deployed successfully.");
    console.log("You can verify the contract manually later using the interact script.");
  }
  
  // Optional: Transfer some tokens to the claimant as a test (only if different from deployer)
  if (claimantAddress.toLowerCase() !== walletClient.account.address.toLowerCase()) {
    console.log("\n🔄 Transferring 1000 tokens to claimant...");
    const transferAmount = BigInt(1000 * 1e18); // 1000 tokens
    const transferTx = await token.write.transfer([claimantAddress as `0x${string}`, transferAmount]);
    
    console.log("Transfer transaction hash:", transferTx);
    
    // Wait for transaction and get receipt
    const receipt = await publicClient.waitForTransactionReceipt({ 
      hash: transferTx 
    });
    
    console.log("✅ Transfer confirmed in block:", receipt.blockNumber);
    
    // Check balances after transfer
    const deployerBalanceAfter = await token.read.balanceOf([walletClient.account.address]);
    const claimantBalance = await token.read.balanceOf([claimantAddress as `0x${string}`]);
    
    console.log("Deployer balance after transfer:", (Number(deployerBalanceAfter) / 1e18).toLocaleString(), "tokens");
    console.log("Claimant balance:", (Number(claimantBalance) / 1e18).toLocaleString(), "tokens");
  } else {
    console.log("\n🔄 Skipping transfer (claimant is same as deployer)");
    const deployerBalance = await token.read.balanceOf([walletClient.account.address]);
    console.log("Deployer/Claimant balance:", (Number(deployerBalance) / 1e18).toLocaleString(), "tokens");
  }
  
  console.log("\n🎉 Deployment completed successfully!");
  console.log("Contract address:", contractAddress);
  console.log("Transaction ID:", deploymentTx);
  console.log("Network:", networkName);
  console.log("Chain ID:", chainId);
  console.log("Deployer:", walletClient.account.address);
  console.log("Claimant:", claimantAddress);
  
  console.log("\n🎯 Transaction ID to submit for your Achievement!");
  console.log("Submit it at https://plunderacademy.com/lessons/jungle/creating-erc20-tokens");
  
  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

main().catch(console.error);
