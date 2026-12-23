
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'my_database';

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new MongoClient(MONGO_URI);
let collection;

function validRating(r) {
    return r !== '' &&
        !isNaN(Number(r)) &&
        Number(r) >= 0 &&
        Number(r) <= 10;
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/movies', async (req, res) => {
    try {
        const movies = await collection.find().toArray();
        res.json(movies);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch movies' });
    }
});

app.post('/api/movies', async (req, res) => {
    try {
        const { title, genre, rating } = req.body;

        if (
            !title ||
            !String(title).trim() ||
            !genre ||
            !String(genre).trim() ||
            rating === undefined ||
            rating === ''
        ) {
            return res.status(400).json({
                error: 'كل الحقول مطلوبة'
            });
        }

        if (!validRating(rating)) {
            return res.status(400).json({
                error: 'التقييم لازم يكون رقم من 0 إلى 10'
            });
        }

        const newMovie = {
            title: String(title).trim(),
            genre: String(genre).trim(),
            rating: Number(rating)
        };

        const result = await collection.insertOne(newMovie);

        res.status(201).json({
            _id: result.insertedId,
            ...newMovie
        });

    } catch (err) {
        res.status(500).json({ error: 'Failed to add movie' });
    }
});

app.patch('/api/movies/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'الـ ID غير صالح'
            });
        }

        const { title, genre, rating } = req.body;
        const updates = {};

        if (title !== undefined) {
            if (!String(title).trim()) {
                return res.status(400).json({
                    error: 'العنوان مينفعش يكون فاضي'
                });
            }
            updates.title = String(title).trim();
        }

        if (genre !== undefined) {
            if (!String(genre).trim()) {
                return res.status(400).json({
                    error: 'النوع مينفعش يكون فاضي'
                });
            }
            updates.genre = String(genre).trim();
        }

        if (rating !== undefined) {
            if (!validRating(rating)) {
                return res.status(400).json({
                    error: 'التقييم لازم يكون رقم من 0 إلى 10'
                });
            }
            updates.rating = Number(rating);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                error: 'مفيش حاجة للتعديل'
            });
        }

        const result = await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                error: 'الفيلم مش موجود'
            });
        }

        res.json({
            message: 'تم التعديل',
            _id: id,
            ...updates
        });

    } catch (err) {
        res.status(500).json({ error: 'Failed to update movie' });
    }
});

app.delete('/api/movies/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'الـ ID غير صالح'
            });
        }

        const result = await collection.deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: 'الفيلم مش موجود'
            });
        }

        res.json({ message: 'تم المسح' });

    } catch (err) {
        res.status(500).json({ error: 'Failed to delete movie' });
    }
});

async function start() {
    await client.connect();

    collection = client.db(DB_NAME).collection('movies');

    console.log('Connected to MongoDB');

    if (await collection.countDocuments() === 0) {
        await collection.insertMany([
            { title: 'Inception', genre: 'Sci-Fi', rating: 8.8 },
            { title: 'The Godfather', genre: 'Crime', rating: 9.2 },
            { title: 'Interstellar', genre: 'Sci-Fi', rating: 8.7 }
        ]);

        console.log('Seed data inserted');
    }

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

start().catch((err) => {
    console.error(err);
    process.exit(1);
});
