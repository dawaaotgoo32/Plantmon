    const { DataTypes } = require("sequelize");
    const sequelize = require("../connection");

    const Supplier = sequelize.define(
    "Supplier",
    {
        id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
        verification_status: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "suspended"),
        defaultValue: "pending",
        },
        business_name_mn: { type: DataTypes.STRING },
        reg_number: { type: DataTypes.STRING },
        bank_name_mn: { type: DataTypes.STRING },
        bank_account: { type: DataTypes.STRING },
        contact_name: { type: DataTypes.STRING },
        contact_phone: { type: DataTypes.STRING },
        rating_avg: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
        rating_count: { type: DataTypes.INTEGER, defaultValue: 0 },
        balance_mnt: { type: DataTypes.BIGINT, defaultValue: 0 },
        earned_mnt: { type: DataTypes.BIGINT, defaultValue: 0 },
    },
    {
        tableName: "suppliers",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
        paranoid: true,
        deletedAt: "deleted_at",
    }
    );

    module.exports = Supplier;
