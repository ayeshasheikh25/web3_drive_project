// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.32;

import {Test, console} from "forge-std/Test.sol";
import {Upload} from "../src/Upload.sol";

contract UploadTest is Test {
    Upload public upload;
    address public alice = address(0xA999);
    address public bob = address(0xB8990);
    address public john = address(0xcd345);

    function setUp() public {
        upload = new Upload();
    }

    function test_Unit_ToAddAndRemoveImg() public {
        string memory _url = "https://ipfs.io";
        
        vm.expectEmit(true, false, false, true);
        emit Upload.URL(alice, _url);

        vm.prank(alice);
        upload.addImg(_url);

        vm.prank(alice);
        string[] memory images = upload.display();
        assertEq(images.length, 1);
        assertEq(images[0], _url);

 
        vm.prank(alice);
        upload.removeImg(0);

        vm.prank(alice);
        string[] memory afterRemove = upload.display();
        assertEq(afterRemove.length, 0);
    }

    function test_Integration_AllowRevokeAndReAllowFile() public {
        string memory _url = "https://ipfs.io";

  
        vm.prank(alice);
        upload.addImg(_url);

        // 2. Alice shares specific file with Bob
        vm.expectEmit(true, true, false, true);
        emit Upload.accessListEvent(alice, bob, true, block.timestamp);

        vm.prank(alice);
        upload.allowAccess(bob, _url);


        vm.expectRevert(abi.encodeWithSelector(Upload.NotAuthorized.selector));
        vm.prank(john);
        upload.disallowAccess(bob, _url);

        vm.prank(alice);
        Upload.Access[] memory sharedList = upload.sharedAccessList();
        assertEq(sharedList.length, 1);
        assertEq(sharedList[0].user, bob);
        assertEq(sharedList[0].url, _url);
        assertEq(sharedList[0].access, true);

        vm.prank(bob);
        Upload.ReceiveList[] memory received = upload.receiveFiles();
        assertEq(received.length, 1);
        assertEq(received[0].user, alice);
        assertEq(received[0].url, _url);
        assertEq(received[0].access, true);


        vm.expectEmit(true, true, false, true);
        emit Upload.revokeAccessList(alice, bob, false, block.timestamp);

        vm.prank(alice);
        upload.disallowAccess(bob, _url);

        vm.prank(bob);
        Upload.ReceiveList[] memory afterRevoke = upload.receiveFiles();
        assertEq(afterRevoke[0].access, false);


        vm.prank(alice);
        upload.allowAccess(bob, _url);

        vm.prank(bob);
        Upload.ReceiveList[] memory afterReAllow = upload.receiveFiles();
        assertEq(afterReAllow.length, 1);
        assertEq(afterReAllow[0].access, true);
    }

    function testFuzz_ofAddImg(
        string memory _url,
        uint256 randomNumber
    ) public {
        address user = vm.addr(bound(randomNumber, 1, 10));

        vm.expectEmit(true, false, false, true);
        emit Upload.URL(user, _url);

        vm.prank(user);
        upload.addImg(_url);

        vm.prank(user);
        string[] memory images = upload.display();
        uint index = images.length - 1;
        assertEq(images[index], _url);
    }

    function testFuzz_ofAllowAccessAndDisallow(
        string memory _url,
        uint256 randomNumber,
        uint256 randomNumberOwner
    ) public {
        address user = vm.addr(bound(randomNumber, 1, 10));
        address owner = vm.addr(bound(randomNumberOwner, 1, 10));

        vm.assume(user != owner);


        vm.prank(owner);
        upload.addImg(_url);

        vm.prank(owner);
        upload.allowAccess(user, _url);

        vm.prank(user);
        Upload.ReceiveList[] memory received = upload.receiveFiles();
        uint recIndex = received.length - 1;
        assertEq(received[recIndex].user, owner);
        assertEq(received[recIndex].url, _url);
        assertEq(received[recIndex].access, true);

        vm.expectRevert(abi.encodeWithSelector(Upload.AlreadyAllowed.selector));
        vm.prank(owner);
        upload.allowAccess(user, _url);

        vm.prank(owner);
        upload.disallowAccess(user, _url);

        vm.prank(owner);
        Upload.Access[] memory list = upload.sharedAccessList();
        uint index = list.length - 1;
        assertEq(list[index].access, false);

        vm.prank(user);
        Upload.ReceiveList[] memory updatedReceived = upload.receiveFiles();
        assertEq(updatedReceived[recIndex].access, false);
    }
}
