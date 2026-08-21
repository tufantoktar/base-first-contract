// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract BaseBuilderBoard {
    struct Post {
        address author;
        string message;
        uint256 timestamp;
    }

    Post[] private posts;

    event PostCreated(
        address indexed author,
        string message,
        uint256 timestamp
    );

    function createPost(string calldata message) external {
        require(bytes(message).length > 0, "Message required");
        require(bytes(message).length <= 280, "Message too long");

        posts.push(
            Post({
                author: msg.sender,
                message: message,
                timestamp: block.timestamp
            })
        );

        emit PostCreated(msg.sender, message, block.timestamp);
    }

    function getPost(uint256 index) external view returns (Post memory) {
        return posts[index];
    }

    function getPostCount() external view returns (uint256) {
        return posts.length;
    }
}
