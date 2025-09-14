// SPDX-License-Identifier: MIT

pragma solidity >=0.8.2 <0.9.0;

contract Payments {

    event PaymentSuccess(address indexed from, uint amount);

    struct Payment {
        address from;
        uint amount;
        uint timestamp;
        string message;
    }

    struct Balance {
        uint totalPayments;
        mapping(uint => Payment) payments;
    }

    mapping(address => Balance)  balances;

    modifier minPrice(uint value){
        require(msg.value >= value, "Transferred less that minimum price");
        _;
    }

    function getCurrentBalance() public view returns (uint) {
        return address(this).balance;
    }

    function getPayment(address from, uint index) external view returns (Payment memory) {
        return balances[from].payments[index];
    }

    function pay(string memory message) minPrice(1000) external payable {
        balances[msg.sender].totalPayments++;

        Payment memory newPayment = Payment(
            msg.sender,
            msg.value,
            block.timestamp,
            message
        );

        balances[msg.sender].payments[block.timestamp] = newPayment;
        emit PaymentSuccess(msg.sender, msg.value);
    }
}
