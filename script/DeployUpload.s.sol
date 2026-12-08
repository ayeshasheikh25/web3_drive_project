// SPDX-License-Identifier: MIT
pragma solidity ^0.8.32;

import {Script, console2} from "forge-std/Script.sol";
import {Upload} from "../src/Upload.sol";

contract DeployUpload is Script {
    function run() external returns (Upload upload) {
        vm.startBroadcast();

        upload = new Upload();

        vm.stopBroadcast();

        console2.log("Upload deployed at:", address(upload));
        return upload;
    }
}