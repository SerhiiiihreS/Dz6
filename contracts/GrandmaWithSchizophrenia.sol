// SPDX-License-Identifier: MIT

pragma solidity >=0.8.2 <0.9.0;

contract GrandmaWithSchizophrenia {
    
    struct Grandchild {
        address grandchildAddress;
        uint birthYear;
        uint birthMonth;
        uint birthDay;
    }

    Grandchild [] public grandchilds;
    uint public totalDeposit;
    uint public grandchildCount;
    mapping(address => bool) public isGrandchild;
    mapping(address => bool) public hasWithdrawnGift;
    address public owner;

    event GrandchildAdded(address indexed grandchildAddress, uint birthYear, uint birthMonth, uint birthDay);
    event GiftWithdrawn(address indexed grandchildAddress, uint amount);
    event DepositAdded(uint amount);

    constructor() payable {
        owner = msg.sender;
        totalDeposit = msg.value;
        grandchildCount = 0;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the contract owner can call this function");
        _;
    }

    function addGrandchild(address _grandchildAddress, uint _birthYear, uint _birthMonth, uint _birthDay) public onlyOwner {
        require(!isGrandchild[_grandchildAddress], "This address is already a grandchild");
        require(_birthYear <= 2023, "Invalid birth year");
        require(_birthMonth >= 1 && _birthMonth <= 12, "Invalid birth month");
        require(_birthDay >= 1 && _birthDay <= 31, "Invalid birth day");

        grandchilds.push(Grandchild({
            grandchildAddress: _grandchildAddress,
            birthYear: _birthYear,
            birthMonth: _birthMonth,
            birthDay: _birthDay
        }));
        isGrandchild[_grandchildAddress] = true;
        grandchildCount++;

        emit GrandchildAdded(_grandchildAddress, _birthYear, _birthMonth, _birthDay);
    }

    function withdrawGift() public {
        require(isGrandchild[msg.sender], "Only grandchild addresses can withdraw gifts");
        require(!hasWithdrawnGift[msg.sender], "Gift already withdrawn");

        uint gift = totalDeposit / grandchildCount;
        payable(msg.sender).transfer(gift);
        hasWithdrawnGift[msg.sender] = true;

        emit GiftWithdrawn(msg.sender, gift);
    }

    function getGrandchildInfo(address _grandchildAddress) public view returns (uint, uint, uint) {
        for (uint i = 0; i < grandchilds.length; i++) {
            if (grandchilds[i].grandchildAddress == _grandchildAddress) {
                return (
                    grandchilds[i].birthYear,
                    grandchilds[i].birthMonth,
                    grandchilds[i].birthDay
                );
            }
        }
        revert("Grandchild not found");
    }

    function getGrandchildAddresses() public view returns (address[] memory) {
        address[] memory addresses = new address[](grandchildCount);
        for (uint i = 0; i < grandchildCount; i++) {
            addresses[i] = grandchilds[i].grandchildAddress;
        }
        return addresses;
    }

    function getGrandchildCount() public view returns (uint) {
        return grandchildCount;
    }

    function addDeposit() public payable onlyOwner {
        totalDeposit += msg.value;
        emit DepositAdded(msg.value);
    }
}