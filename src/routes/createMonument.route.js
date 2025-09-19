const { MonumentModel } = require('../db/sequelize');
const { handleError } = require('../../helper');

module.exports = (app) => {
    app.post('/api/monuments', async (req, res) => {
        const { monument } = req.body;

        try {

            const createdMonument = await MonumentModel.create(monument);

            // Emit real-time notification to all connected WebSocket clients
            try {
                const io = req.app.get('io');
                if (io) {
                    const createdAt = createdMonument.created instanceof Date
                        ? createdMonument.created.toISOString()
                        : new Date().toISOString();
                    io.emit('notification', {
                        event: 'newMonument',
                        data: {
                            id: createdMonument.id,
                            title: createdMonument.title,
                            description: createdMonument.description || null,
                            createdAt
                        }
                    });
                }
            } catch (socketError) {
                // Ne bloque pas la création si l'émission échoue; journalisation côté serveur
                console.error('Socket emit error (newMonument):', socketError);
            }

            const message = `Le monument ${createdMonument.title} a bien été créé.`;
            res.status(201).json({ message, data: createdMonument });

        } catch (error) {
            const message = "Le monument n'a pas pu être créé. Réessayez dans quelques instants.";
            return handleError(res, error, message);
        }
    });
}