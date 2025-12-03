const express = require("express");
const dotenv = require('dotenv');
const cors = require('cors');
const apiRouter = require("./routes/mainRouter");
const sequelize = require("./db/db");
const models = require("./models/models");
const uploadImagesMiddleware = require("./middleware/uploadImagesMiddleware");

const { typesenseFill, createCollectionIfNotExist, deleteTypesense } = require("./search/Typesense"); 

dotenv.config();
const app = express();
const PORT = process.env.PORT || 8080;


app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/', apiRouter);


const start = async () => {
    try {
        await sequelize.authenticate();
        sequelize.sync()
        .then(() => console.log("DB synced"))
        .catch((err) => console.error("Error syncing DB", err));

        await deleteTypesense();

        await createCollectionIfNotExist();

        await typesenseFill();
        
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.log("Error during server startup:", error);
    }
}

start();
