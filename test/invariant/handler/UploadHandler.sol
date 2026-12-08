// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.32;

import {Test, console} from "forge-std/Test.sol";
import {Upload} from "../../../src/Upload.sol";

contract UploadHandler is Test {
    Upload public upload;
    
    address[] public actors;

    struct SharedRecord {
        address user;
        string url;
    }

    mapping(address => string[]) public ownerFiles;
    mapping(address => SharedRecord[]) public knownShares;
    mapping(address => mapping(string => mapping(address => bool))) public everShared;
    mapping(address => mapping(string => mapping(address => bool))) public ghostOwnership;
    mapping(address => uint256) public imageCount;

    constructor(Upload _upload) {
        upload = _upload;

        actors.push(makeAddr("Alice"));
        actors.push(makeAddr("Bob"));
        actors.push(makeAddr("John"));
        actors.push(makeAddr("Sara"));
    }

    function actorCount() external view returns (uint256) {
        return actors.length;
    }

    function knownSharesCount(address owner) external view returns (uint256) {
        return knownShares[owner].length;
    }

    function addImage(uint256 actorIdx, bytes32 content) public {
        address owner = actors[bound(actorIdx, 0, actors.length - 1)];

        string memory url = vm.toString(content);

        vm.prank(owner);
        upload.addImg(url);

        ownerFiles[owner].push(url);
        imageCount[owner]++;
    }

    function removeImg(uint256 actorIdx, uint256 imageIndex) public {
        address owner = actors[bound(actorIdx, 0, actors.length - 1)];

        vm.assume(imageCount[owner] > 0);
        
        uint256 index = bound(imageIndex, 0, imageCount[owner] - 1);

        vm.prank(owner);
        upload.removeImg(index);

 
        uint256 lastIdx = ownerFiles[owner].length - 1;
        ownerFiles[owner][index] = ownerFiles[owner][lastIdx];
        ownerFiles[owner].pop();

        imageCount[owner]--;
    }

    function grantAccess(uint256 ownerIndex, uint256 userIndex, uint256 fileIndex) public {
        address owner = actors[bound(ownerIndex, 0, actors.length - 1)];
        address user = actors[bound(userIndex, 0, actors.length - 1)];

        vm.assume(owner != user);
        vm.assume(imageCount[owner] > 0);

        string memory url = ownerFiles[owner][bound(fileIndex, 0, imageCount[owner] - 1)];

        vm.assume(!ghostOwnership[owner][url][user]);

        ghostOwnership[owner][url][user] = true;

        if (!everShared[owner][url][user]) {
            everShared[owner][url][user] = true;
            knownShares[owner].push(SharedRecord(user, url));
        }

        vm.prank(owner);
        upload.allowAccess(user, url);
    }

    function revokeAccess(uint256 ownerIndex, uint256 shareIndex) public {
        address owner = actors[bound(ownerIndex, 0, actors.length - 1)];

        vm.assume(knownShares[owner].length > 0);

        uint256 idx = bound(shareIndex, 0, knownShares[owner].length - 1);
        SharedRecord memory record = knownShares[owner][idx];

        vm.assume(ghostOwnership[owner][record.url][record.user]);

        ghostOwnership[owner][record.url][record.user] = false;

        vm.prank(owner);
        upload.disallowAccess(record.user, record.url);
    }
}
