// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract BaseFirstContract {
    address public owner;
    string public message = "Built on Base";

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function setMessage(string calldata newMessage) external onlyOwner {
        message = newMessage;
    }
}
