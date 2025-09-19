const { UserModel, MonumentModel, FavoriteModel } = require('../db/sequelize');
const { handleError } = require('../../helper');

module.exports = (app) => {
  // POST /favorites/:monumentId - Ajouter un monument aux favoris de l'utilisateur connecté
  app.post('/api/favorites/:monumentId', async (req, res) => {
    try {
      const username = req?.user?.userName;
      if (!username) {
        const err = new Error('Utilisateur non authentifié');
        err.status = 401;
        throw err;
      }

      const monumentId = parseInt(req.params.monumentId, 10);
      if (Number.isNaN(monumentId)) {
        const err = new Error('monumentId invalide');
        err.status = 400;
        throw err;
      }

      const [user, monument] = await Promise.all([
        UserModel.findOne({ where: { username } }),
        MonumentModel.findByPk(monumentId)
      ]);

      if (!user) {
        const err = new Error('Utilisateur introuvable');
        err.status = 404;
        throw err;
      }
      if (!monument) {
        const err = new Error('Monument introuvable');
        err.status = 404;
        throw err;
      }

      const favorite = await FavoriteModel.create({ userId: user.id, monumentId: monument.id });
      return res.status(201).json({ message: "Monument ajouté aux favoris", data: { id: favorite.id, userId: user.id, monumentId: monument.id } });
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        return handleError(res, error, "Ce monument est déjà dans vos favoris");
      } else {
        return handleError(res, error, "Erreur lors de l'ajout du favori");
      }
    }
  });

  // DELETE /favorites/:monumentId - Supprimer un monument des favoris
  app.delete('/api/favorites/:monumentId', async (req, res) => {
    try {
      const username = req?.user?.userName;
      if (!username) {
        const err = new Error('Utilisateur non authentifié');
        err.status = 401;
        throw err;
      }

      const monumentId = parseInt(req.params.monumentId, 10);
      if (Number.isNaN(monumentId)) {
        const err = new Error('monumentId invalide');
        err.status = 400;
        throw err;
      }

      const user = await UserModel.findOne({ where: { username } });
      if (!user) {
        const err = new Error('Utilisateur introuvable');
        err.status = 404;
        throw err;
      }

      const deleted = await FavoriteModel.destroy({ where: { userId: user.id, monumentId } });
      if (deleted === 0) {
        const err = new Error("Ce favori n'existe pas");
        err.status = 404;
        throw err;
      }

      return res.json({ message: "Monument retiré des favoris", data: { monumentId } });
    } catch (error) {
      return handleError(res, error, "Erreur lors de la suppression du favori");
    }
  });

  // GET /favorites - Récupérer la liste des monuments favoris de l'utilisateur connecté
  app.get('/api/favorites', async (req, res) => {
    try {
      const username = req?.user?.userName;
      if (!username) {
        const err = new Error('Utilisateur non authentifié');
        err.status = 401;
        throw err;
      }

      const user = await UserModel.findOne({
        where: { username },
        include: [{ model: MonumentModel, as: 'favoriteMonuments' }]
      });

      if (!user) {
        const err = new Error('Utilisateur introuvable');
        err.status = 404;
        throw err;
      }

      return res.json({ message: "Liste des favoris récupérée", data: user.favoriteMonuments || [] });
    } catch (error) {
      return handleError(res, error, "Erreur lors de la récupération des favoris");
    }
  });
};
