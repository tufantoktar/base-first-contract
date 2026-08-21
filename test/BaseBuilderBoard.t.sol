// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/BaseBuilderBoard.sol";

contract BaseBuilderBoardTest is Test {
    BaseBuilderBoard board;

    address alice = address(0xA11CE);

    function setUp() public {
        board = new BaseBuilderBoard();
    }

    function testInitialPostCountIsZero() public view {
        assertEq(board.getPostCount(), 0);
    }

    function testUserCanCreatePost() public {
        vm.prank(alice);
        board.createPost("Building on Base");

        assertEq(board.getPostCount(), 1);

        BaseBuilderBoard.Post memory post = board.getPost(0);

        assertEq(post.author, alice);
        assertEq(post.message, "Building on Base");
        assertGt(post.timestamp, 0);
    }

    function testEmptyMessageReverts() public {
        vm.expectRevert("Message required");
        board.createPost("");
    }

    function testMessageOver280CharactersReverts() public {
        bytes memory chars = new bytes(281);

        for (uint256 i = 0; i < 281; i++) {
            chars[i] = "A";
        }

        vm.expectRevert("Message too long");
        board.createPost(string(chars));
    }

    function test280CharacterMessageWorks() public {
        bytes memory chars = new bytes(280);

        for (uint256 i = 0; i < 280; i++) {
            chars[i] = "A";
        }

        board.createPost(string(chars));

        assertEq(board.getPostCount(), 1);
    }
}
