import express from "express"
import dotenv from "dotenv"
import bodyParser from "body-parser"
import ivrRoutes from "./routes/ivrRoutes.js";

dotenv.config()
const app = express()

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


app.use("/", ivrRoutes);

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
