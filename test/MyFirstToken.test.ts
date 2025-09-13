import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseEther, zeroAddress, getAddress } from "viem";

import { network } from "hardhat";

describe("MyFirstToken", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const [owner, claimant] = await viem.getWalletClients();

  it("Should deploy with correct initial state", async function () {
    const token = await viem.deployContract("MyFirstToken", [claimant.account.address]);
    
    // Check basic properties
    assert.equal(await token.read.name(), "My First Token");
    assert.equal(await token.read.symbol(), "MFT");
    assert.equal(await token.read.decimals(), 18);
    assert.equal(await token.read.totalSupply(), parseEther("1000000"));
    
    // Check claimant is set correctly
    assert.equal(getAddress(await token.read.claimant()), getAddress(claimant.account.address));
    
    // Check that deployer received all tokens
    assert.equal(await token.read.balanceOf([owner.account.address]), parseEther("1000000"));
  });
  
  it("Should transfer tokens correctly", async function () {
    const [ownerClient, claimantClient, addr1Client] = await viem.getWalletClients();
    
    const token = await viem.deployContract("MyFirstToken", [claimantClient.account.address]);
    
    // Transfer 1000 tokens to addr1
    await token.write.transfer([addr1Client.account.address, parseEther("1000")]);
    
    assert.equal(await token.read.balanceOf([addr1Client.account.address]), parseEther("1000"));
    assert.equal(await token.read.balanceOf([ownerClient.account.address]), parseEther("999000"));
  });
  
  it("Should reject zero address as claimant", async function () {
    await assert.rejects(
      async () => {
        await viem.deployContract("MyFirstToken", [zeroAddress]);
      },
      /Claimant cannot be zero address/
    );
  });
});
