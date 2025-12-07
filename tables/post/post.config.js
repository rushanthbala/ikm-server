// Fields required ONLY for Post creation
module.exports = {
  tableName: "post",
  requiredFields: ["name", "price", "stockAvailable"],

  include: {
    user: {
      select: { id: true, name: true, email: true }
    }
  }
};
