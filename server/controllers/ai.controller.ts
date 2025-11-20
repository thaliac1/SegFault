import express, { Response } from 'express';
import { AIRequest, FakeSOSocket } from '../types/types';
import { queryAI } from '../services/ai.service';


const aiController = (socket: FakeSOSocket) => {
  const router = express.Router();

  const sendAIQuery = async (req: AIRequest, res: Response): Promise<void> => {
    const prompt = req.body.prompt;

    try {
      const response = await queryAI(prompt);

      res.json(response);
    } catch (err) {
      res.status(500).send(`Error when sending AI query: ${(err as Error).message}`);
    }
  };

  // add appropriate HTTP verbs and their endpoints to the router.
  router.post('/queryAI', sendAIQuery);

  return router;
};

export default aiController;
