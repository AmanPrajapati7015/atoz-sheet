import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import path from "path";
import { fileURLToPath } from "url";

// Recreate __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config();

import apiRouter  from './model.js'

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../front-end/dist")));


const PORT = process.env.PORT || 3000;



app.use('/api', apiRouter)

app.get('/check', (req, res)=>{
  res.send('running fine');
})



app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
