const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express()
const port = process.env.PORT || 3000;

//middlewares
app.use(cors())
app.use(express.json())
// const uri = "mongodb+srv://zannatulmawa38_db_user:eWYakCnpAqy1vKVg@cluster0.jbskmxj.mongodb.net/?appName=Cluster0";
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.jbskmxj.mongodb.net/?appName=Cluster0`;

//
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();
        const db = client.db('import_export_db');
        const productCollection = db.collection('products');
        const userCollection = db.collection('users');
        const importsCollection = db.collection("imports");
        const exportsCollection = db.collection("exports");


        app.post("/users", async (req, res) => {
            const newUser = req.body;

            const email = req.body.email;
            const query = { email: email }
            const existingUser = await userCollection.findOne(query);
            if (existingUser) {
                res.send("user already exist!")
            }
            else {
                const result = await userCollection.insertOne(newUser);
                res.send(result)
            }
        })


        app.post("/products", async (req, res) => {
            const newProduct = req.body;
            const result = await productCollection.insertOne(newProduct);
            res.send(result);

        })

        // app.patch("/products/:id", async (req, res) => {
        //     const id = req.params.id;
        //     const updateProducts = req.body;
        //     // const query = { _id: id };
        //     const query = { _id: new ObjectId(id) };
        //     const updateDoc = {
        //         $set: {
        //             product_name: updateProducts.product_name,
        //             product_image: updateProducts.product_image,
        //             price: updateProducts.price,
        //             origin_country: updateProducts.origin_country,
        //             rating: updateProducts.rating,
        //             available_quantity: updateProducts.available_quantity,
        //             updated_at: new Date()
        //         },
        //     };
        //     const result = await productCollection.updateOne(query, updateDoc);
        //     res.send(result);
        // })


        app.delete("/products/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await productCollection.deleteOne(query);
            res.send(result);
        });

        app.get("/products", async (req, res) => {
            const cursor = await productCollection.find();
            const result = await cursor.toArray()
            res.send(result);
        })

        app.get("/products/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: id };
            // const query = { _id: new ObjectId(id) };
            const result = await productCollection.findOne(query);
            res.send(result)
        })

        app.get("/products", async (req, res) => {
            const email = req.query.email;
            const query = email ? { exporter_email: email } : {};
            const cursor = productCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });

        app.patch("/products/:id", async (req, res) => {
            const id = req.params.id;
            const { quantity } = req.body;

            const result = await productCollection.updateOne(
                { _id: new ObjectId(id) },
                {
                    $inc: { available_quantity: -quantity }
                }
            );

            res.send(result);
        });

        // --- IMPORTS  ---
        app.get("/imports", async (req, res) => {
            const email = req.query.email;
            const query = email ? { importer_email: email } : {};
            const cursor = importsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });
        app.get("/imports", async (req, res) => {
            const email = req.query.email;
            const query = {};

            if (email) {
                query.importer_email = email;
            }
            const cursor = importsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });

        app.get('/products/imports/:productId', async (req, res) => {
            const productId = req.params.productId;
            const query = { product: productId }
            const cursor = importsCollection.find(query).sort({ price: -1 });
            const result = await cursor.toArray();
            res.send(result)
        })

        app.post("/imports", async (req, res) => {
            const newBid = req.body;
            const result = await importsCollection.insertOne(newBid);
            res.send(result);
        });

        app.delete("/imports/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await importsCollection.deleteOne(query);
            res.send(result);
        });
        //exports

        app.get("/exports", async (req, res) => {
            const email = req.query.email;
            const query = email ? { exporter_email: email } : {};
            const cursor = exportsCollection.find(query);
            const result = await cursor.toArray();
            res.send(result);
        });
        app.post("/exports", async (req, res) => {
            const newBid = req.body;
            const result = await exportsCollection.insertOne(newBid);
            res.send(result);
        });
        //delete 
        app.delete("/exports/:id", async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await exportsCollection.deleteOne(query);
            res.send(result);
        });
        app.patch("/exports/:id", async (req, res) => {
            const id = req.params.id;
            const updateProducts = req.body;
            // const query = { _id: id };
            const query = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    product_name: updateProducts.product_name,
                    product_image: updateProducts.product_image,
                    price: updateProducts.price,
                    origin_country: updateProducts.origin_country,
                    rating: updateProducts.rating,
                    available_quantity: updateProducts.available_quantity,
                    updated_at: new Date()
                },
            };
            const result = await productCollection.updateOne(query, updateDoc);
            res.send(result);
        })
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment.you successfully connected to mongoDB")
    }
    finally {

    }
}

run()

app.get("/", (req, res) => {
    res.send("Import Export Server running")
})
app.listen(port, () => {
    console.log(`listening  on port ${port}`)
})