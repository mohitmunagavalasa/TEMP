// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import * as data from './ticketsDB.json';

const tickets = (req: NextApiRequest, res: NextApiResponse) => {
  res.status(200).json({ message: 'No data' });
};

export default tickets;
