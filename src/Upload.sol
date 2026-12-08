// SPDX-License-Identifier: MIT

pragma solidity ^0.8.32;

contract Upload {
    struct Access {
        address user;
        string url;
        bool access;
        uint256 time;
    }

    struct ReceiveList {
        address user;
        string url;
        bool access;
        uint256 time;
    }

    mapping(address => Access[]) public accessList;
    mapping(address => mapping(string => mapping(address => uint)))
        private accessIndex;
    mapping(address => string[]) private URLimg;
    mapping(address => mapping(string => mapping(address => bool)))
        private ownership;
    mapping(address => mapping(string => mapping(address => bool)))
        private previousData;
    mapping(address => ReceiveList[]) public receiveList;
    mapping(address => mapping(address => mapping(string => bool)))
        private receiveAdded;
    mapping(address => mapping(address => mapping(string => uint)))
        private receiveIndex;

    event accessListEvent(
        address indexed _owner,
        address indexed _user,
        bool _access,
        uint256 time
    );
    event URL(address indexed _owner, string _url);
    event revokeAccessList(
        address indexed _owner,
        address indexed _user,
        bool _access,
        uint256 time
    );

    error NotAuthorized();
    error InvalidIndex();
    error AlreadyAllowed();

    function addImg(string memory url) public {
        URLimg[msg.sender].push(url);
        emit URL(msg.sender, url);
    }

    function removeImg(uint index) public {
        if (index >= URLimg[msg.sender].length) revert InvalidIndex();
        uint lastIndex = URLimg[msg.sender].length - 1;
        URLimg[msg.sender][index] = URLimg[msg.sender][lastIndex];
        URLimg[msg.sender].pop();
    }

    function allowAccess(address user, string memory url) external {
        if (ownership[msg.sender][url][user]) revert AlreadyAllowed();
        ownership[msg.sender][url][user] = true;
        if (previousData[msg.sender][url][user]) {
            uint index = accessIndex[msg.sender][url][user];
            accessList[msg.sender][index].access = true;
            accessList[msg.sender][index].time = block.timestamp;
        } else {
            previousData[msg.sender][url][user] = true;
            accessIndex[msg.sender][url][user] = accessList[msg.sender].length;
            accessList[msg.sender].push(
                Access(user, url, true, block.timestamp)
            );
        }

        if (receiveAdded[user][msg.sender][url]) {
            uint idxreceive = receiveIndex[user][msg.sender][url];
            receiveList[user][idxreceive].access = true;
        } else {
            receiveAdded[user][msg.sender][url] = true;
            receiveIndex[user][msg.sender][url] = receiveList[user].length;
            receiveList[user].push(
                ReceiveList(msg.sender, url, true, block.timestamp)
            );
        }

        emit accessListEvent(msg.sender, user, true, block.timestamp);
    }

    function disallowAccess(address user, string memory url) public {
        if (!ownership[msg.sender][url][user]) revert NotAuthorized();
        ownership[msg.sender][url][user] = false;
        uint index = accessIndex[msg.sender][url][user];
        accessList[msg.sender][index].access = false;
        accessList[msg.sender][index].time = block.timestamp;
        if (receiveAdded[user][msg.sender][url]) {
            uint idxreceive = receiveIndex[user][msg.sender][url];
            receiveList[user][idxreceive].access = false;
            receiveList[user][idxreceive].time = block.timestamp;
        }
        emit revokeAccessList(msg.sender, user, false, block.timestamp);
    }

    function display() public view returns (string[] memory) {
        return URLimg[msg.sender];
    }

    function receiveFiles() public view returns (ReceiveList[] memory) {
        return receiveList[msg.sender];
    }

    function sharedAccessList() public view returns (Access[] memory) {
        return accessList[msg.sender];
    }
}

//0x7ab9face948ee5de97b33785bc69a24fad6df14c