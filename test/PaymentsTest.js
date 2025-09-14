const {loadFixture, expect, ethers} = require("./setup");
describe("Payments", function () {
  async function deploy() {
    const [user1, user2] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory("Payments");

    const payments = await Factory.deploy();

    await payments.waitForDeployment();

    return {payments, user1, user2};
  }

  it("empty balance and address", async function () {
    const {payments, user1, user2} = await loadFixture(deploy);

    console.log(await payments.getAddress());
    console.log(await user1.address);

    console.log("User balance:", await ethers.provider.getBalance(user1.address));
    console.log("User balance:", await ethers.provider.getBalance(user2.address));
    console.log("Contract balance:", await ethers.provider.getBalance(payments.target));

    expect(payments.target, "Contract address isn't a proper address").to.be.properAddress;

    // await payments.pay("First payment", {value: 1000});


    const balance = await payments.getCurrentBalance();
    expect(balance,"Contract balance must be 0").to.be.equal(0);


  });

  it("pay function is working", async function () {
    const {payments, user1, user2} = await loadFixture(deploy);

    const waitValue = 1000;
    const paymentMessage = "Hello from hardhat";
    const paymentIndex = 0;

    const tx = await payments.pay(paymentMessage, { value: waitValue });

    expect(tx, "User balance must changed").to.be.changeEtherBalance(user1, -waitValue);

    const paymentInfo = await payments.getPayment(user1.address, paymentIndex);
    console.log("Transaction:", tx);
    console.log("Payment Info:", paymentInfo);

    console.log("Block Number:", await ethers.provider.getBlockNumber());
    const currentBlock = await ethers.provider.getBlock(
      await ethers.provider.getBlockNumber()
    );

    expect(paymentInfo.amount, "Payment amount is incorrect").to.be.equal(waitValue);
    expect(paymentInfo.message, "Payment message is incorrect").to.be.equal(paymentInfo.message);
    expect(paymentInfo.from, "Payment sender is incorrect").to.be.equal(await user1.address);
    expect(currentBlock.timestamp, "Payment timestamp is incorrect").to.be.equal(paymentInfo.timestamp);

    const ltMinWeiValue=900;
    const revertedMessage="Transferred less that minimum price";


    // const revertedTx= await payments.connect(user2).pay("Hello from user2", { value: ltMinWeiValue });

    // console.log("Reverted Transaction:", revertedTx);

    await expect(
      payments.connect(user2).pay(revertedMessage, { value: ltMinWeiValue })
    ).to.be.revertedWith(revertedMessage);

    await expect(tx).to.emit(payments, "PaymentSuccess").withArgs(user1.address, waitValue, paymentMessage);

  })

    
})