// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {MyFirstToken} from "./MyFirstToken.sol";
import {Test} from "forge-std/Test.sol";

contract MyFirstTokenTest is Test {
    MyFirstToken token;
    address owner;
    address claimant;
    address user1;
    address user2;

    function setUp() public {
        owner = address(this);
        claimant = makeAddr("claimant");
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        
        token = new MyFirstToken(claimant);
    }

    function test_InitialState() public view {
        require(keccak256(bytes(token.name())) == keccak256(bytes("My First Token")), "Name should be 'My First Token'");
        require(keccak256(bytes(token.symbol())) == keccak256(bytes("MFT")), "Symbol should be 'MFT'");
        require(token.decimals() == 18, "Decimals should be 18");
        require(token.totalSupply() == 1000000 * 10**18, "Total supply should be 1 million tokens");
        require(token.claimant() == claimant, "Claimant should be set correctly");
        require(token.balanceOf(owner) == 1000000 * 10**18, "Owner should have all tokens initially");
    }

    function test_Transfer() public {
        uint256 transferAmount = 1000 * 10**18;
        uint256 initialOwnerBalance = token.balanceOf(owner);
        
        token.transfer(user1, transferAmount);
        
        require(token.balanceOf(user1) == transferAmount, "User1 should receive transferred tokens");
        require(token.balanceOf(owner) == initialOwnerBalance - transferAmount, "Owner balance should decrease");
    }

    function test_ZeroAddressClaimant() public {
        vm.expectRevert("Claimant cannot be zero address");
        new MyFirstToken(address(0));
    }

    function testFuzz_Transfer(uint256 amount) public {
        // Bound the amount to be within the owner's balance
        amount = bound(amount, 0, token.balanceOf(owner));
        
        uint256 initialOwnerBalance = token.balanceOf(owner);
        uint256 initialUser1Balance = token.balanceOf(user1);
        
        token.transfer(user1, amount);
        
        require(token.balanceOf(user1) == initialUser1Balance + amount, "User1 balance should increase by amount");
        require(token.balanceOf(owner) == initialOwnerBalance - amount, "Owner balance should decrease by amount");
    }

    function test_TransferMoreThanBalance() public {
        uint256 ownerBalance = token.balanceOf(owner);
        uint256 excessiveAmount = ownerBalance + 1;
        
        vm.expectRevert();
        token.transfer(user1, excessiveAmount);
    }

    function test_ClaimantIsImmutable() public view {
        // Test that claimant cannot be changed (it's a public variable, no setter)
        require(token.claimant() == claimant, "Claimant should remain unchanged");
    }
}
