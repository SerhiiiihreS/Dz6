const {loadFixture, expect, ethers} = require("./setup");

describe("GrandmaWithSchizophrenia", function () {
  
    async function deploy() {
        const [Grandma,  Grandchild1,  Grandchild2] = await ethers.getSigners();

        const Factory = await ethers.getContractFactory("GrandmaWithSchizophrenia");

        const GrandmaWithSchizophrenia = await Factory.deploy();

        await GrandmaWithSchizophrenia.waitForDeployment();

        return {GrandmaWithSchizophrenia,Grandma, Grandchild1, Grandchild2};
    }

    it("addGrandchild function is working", async function () {
        const {GrandmaWithSchizophrenia,Grandma, Grandchild1, Grandchild2} = await loadFixture(deploy);
        const tx = await GrandmaWithSchizophrenia.connect(Grandma).addGrandchild(Grandchild1.address);
        await tx.wait();
        const isGrandchild1 = await GrandmaWithSchizophrenia.isGrandchild(Grandchild1.address);
        expect(isGrandchild1, "Grandchild1 should be added as grandchild").to.be.equal(true);
        const isGrandchild2 = await GrandmaWithSchizophrenia.isGrandchild(Grandchild2.address);
        expect(isGrandchild2, "Grandchild2 should not be added as grandchild").to.be.equal(false);
                    });
    

    it("deposit function is working", async function () {
        const {GrandmaWithSchizophrenia,Grandma, Grandchild1} = await loadFixture(deploy);
        const tx1 = await GrandmaWithSchizophrenia.connect(Grandma).addGrandchild(Grandchild1.address);
        await tx1.wait();
        const depositAmount = ethers.parseEther("1.0");
        const tx2 = await GrandmaWithSchizophrenia.connect(Grandma).deposit({value: depositAmount});
        await tx2.wait();
        const contractBalance = await ethers.provider.getBalance(GrandmaWithSchizophrenia.target);
        expect(contractBalance, "Contract balance should be equal to deposit amount").to.be.equal(depositAmount);
    });

    it("withdraw function is working", async function () {
        const {GrandmaWithSchizophrenia,Grandma, Grandchild1, Grandchild2} = await loadFixture(deploy);
        const tx1 = await GrandmaWithSchizophrenia.connect(Grandma).addGrandchild(Grandchild1.address);
        await tx1.wait();
        const depositAmount = ethers.parseEther("1.0");
        const tx2 = await GrandmaWithSchizophrenia.connect(Grandma).deposit({value: depositAmount});
        await tx2.wait();
        const contractBalance = await ethers.provider.getBalance(GrandmaWithSchizophrenia.target);
        expect(contractBalance, "Contract balance should be equal to deposit amount").to.be.equal(depositAmount);
        const withdrawAmount = ethers.parseEther("0.5");
        const tx3 = await GrandmaWithSchizophrenia.connect(Grandchild1).withdraw(withdrawAmount);
        await tx3.wait();
        const contractBalanceAfterWithdraw = await ethers.provider.getBalance(GrandmaWithSchizophrenia.target);
        expect(contractBalanceAfterWithdraw, "Contract balance should be equal to deposit amount minus withdraw amount").to.be.equal(depositAmount - withdrawAmount);
        const grandchild1Balance = await ethers.provider.getBalance(Grandchild1.address);
        expect(grandchild1Balance, "Grandchild1 balance should be equal to withdraw amount").to.be.equal(withdrawAmount);
  });
  
    it("only grandchild can withdraw", async function () {
        const {GrandmaWithSchizophrenia,Grandma, Grandchild1, Grandchild2} = await loadFixture(deploy);
        const tx1 = await GrandmaWithSchizophrenia.connect(Grandma).addGrandchild(Grandchild1.address);
        await tx1.wait();
        const depositAmount = ethers.parseEther("1.0");
        const tx2 = await GrandmaWithSchizophrenia.connect(Grandma).deposit({value: depositAmount});
        await tx2.wait();
        const contractBalance = await ethers.provider.getBalance(GrandmaWithSchizophrenia.target);
        expect(contractBalance, "Contract balance should be equal to deposit amount").to.be.equal(depositAmount);
        const withdrawAmount = ethers.parseEther("0.5");
        await expect(GrandmaWithSchizophrenia.connect(Grandchild2).withdraw(withdrawAmount)).to.be.revertedWith("Only grandchild can withdraw");
  });

    it("cannot withdraw more than balance", async function () {
        const {GrandmaWithSchizophrenia,Grandma, Grandchild1, Grandchild2} = await loadFixture(deploy);
        const tx1 = await GrandmaWithSchizophrenia.connect(Grandma).addGrandchild(Grandchild1.address);
        await tx1.wait();
        const depositAmount = ethers.parseEther("1.0");
        const tx2 = await GrandmaWithSchizophrenia.connect(Grandma).deposit({value: depositAmount});
        await tx2.wait();
        const contractBalance = await ethers.provider.getBalance(GrandmaWithSchizophrenia.target);
        expect(contractBalance, "Contract balance should be equal to deposit amount").to.be.equal(depositAmount);
        const withdrawAmount = ethers.parseEther("1.5");
        await expect(GrandmaWithSchizophrenia.connect(Grandchild1).withdraw(withdrawAmount)).to.be.revertedWith("Insufficient balance in the contract"); 
    });

});
