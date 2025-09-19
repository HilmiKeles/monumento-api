module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Favorite', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    monumentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  }, {
    timestamps: true,
    createdAt: 'created',
    updatedAt: false,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'monumentId'],
        name: 'unique_user_monument_favorite'
      }
    ]
  });
};
