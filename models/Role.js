    const { DataTypes } = require("sequelize");
    const sequelize = require("../connection");

    const Role = sequelize.define(
    "Role",
    {
        id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
        code: { type: DataTypes.STRING, unique: true },
        name_mn: { type: DataTypes.STRING },
        name_en: { type: DataTypes.STRING },
    },
    {
        tableName: "roles",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
        paranoid: true,
        deletedAt: "deleted_at",
    }
    );

    module.exports = Role;
