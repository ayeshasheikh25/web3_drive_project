// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.32;

import {Test, console} from "forge-std/Test.sol";
import {Upload} from "../../src/Upload.sol";
import {UploadHandler} from "./handler/UploadHandler.sol";

contract UploadInvariantTest is Test {
    Upload public upload;
    UploadHandler public handler;

    function setUp() public {
        upload = new Upload();
        handler = new UploadHandler(upload);

        targetContract(address(handler));
    }


    function invariant_ownerCanViewImages() public {
        for (uint256 i = 0; i < handler.actorCount(); i++) {
            address owner = handler.actors(i);
            vm.prank(owner);
            string[] memory images = upload.display();
            assertEq(images.length, handler.imageCount(owner));
        }
    }


    function invariant_accessListConsistency() public {
        for (uint256 i = 0; i < handler.actorCount(); i++) {
            address owner = handler.actors(i);
            uint256 count = handler.knownSharesCount(owner);

            vm.prank(owner);
            Upload.Access[] memory contractList = upload.sharedAccessList();
            assertEq(contractList.length, count);

            for (uint256 j = 0; j < count; j++) {
                (address expectedUser, string memory expectedUrl) = handler.knownShares(owner, j);

                assertEq(expectedUser, contractList[j].user);
                assertEq(expectedUrl, contractList[j].url);
                assertEq(contractList[j].access, handler.ghostOwnership(owner, expectedUrl, expectedUser));

    
                for (uint256 k = j + 1; k < count; k++) {
                    (address nextUser, string memory nextUrl) = handler.knownShares(owner, k);
                    bool isSamePair = (expectedUser == nextUser) &&
                        (keccak256(bytes(expectedUrl)) == keccak256(bytes(nextUrl)));
                    assertFalse(isSamePair);
                }
            }
        }
    }


    function invariant_receiverSyncConsistency() public {
        for (uint256 i = 0; i < handler.actorCount(); i++) {
            address receiver = handler.actors(i);

            vm.prank(receiver);
            Upload.ReceiveList[] memory received = upload.receiveFiles();

            for (uint256 j = 0; j < received.length; j++) {
                address owner = received[j].user;
                string memory url = received[j].url;
                bool expectedAccess = handler.ghostOwnership(owner, url, receiver);

                assertEq(received[j].access, expectedAccess);
            }
        }
    }
}
