// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract BaseFirstContract {
    string public message = "Built on Base";

    function setMessage(string calldata newMessage) external {
        message = newMessage;
    }
}
