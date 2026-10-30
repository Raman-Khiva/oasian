
import express, { Request, Response } from 'express'
import { logger } from './lib/logger.js';
import {pinoHttp} from 'pino-http'


const app = express();

app.use(pinoHttp({logger}));

// health route 
app.get("/health",(req : Request, res : Response)=>{
    res.status(200).json({
        health : 100,
        message : "server health is full."
    })
})


app.listen(4000,()=>{
    console.log("app started successfully at port 4000");
})