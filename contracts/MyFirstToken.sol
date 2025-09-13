// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyFirstToken is ERC20 {
    address public claimant;  // The wallet that can claim achievement credit
    
    constructor(address _claimant) ERC20("My First Token", "MFT") {
        require(_claimant != address(0), "Claimant cannot be zero address");
        claimant = _claimant;
        // Mint 1 million tokens to the deployer
        _mint(msg.sender, 1000000 * 10**18);
    }
}
