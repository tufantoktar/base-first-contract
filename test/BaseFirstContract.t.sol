// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/BaseFirstContract.sol";

contract BaseFirstContractTest is Test {
    BaseFirstContract contractUnderTest;

    address nonOwner = address(0xBEEF);

    function setUp() public {
        contractUnderTest = new BaseFirstContract();
    }

    function testInitialMessage() public {
        assertEq(contractUnderTest.message(), "Built on Base");
    }

    function testOwnerIsDeployer() public {
        assertEq(contractUnderTest.owner(), address(this));
    }

    function testOwnerCanUpdateMessage() public {
        contractUnderTest.setMessage("Hello Base");
        assertEq(contractUnderTest.message(), "Hello Base");
    }

    function testNonOwnerCannotUpdateMessage() public {
        vm.prank(nonOwner);
        vm.expectRevert("Not owner");
        contractUnderTest.setMessage("Hacked");
    }
}
