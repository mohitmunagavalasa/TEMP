import { NextApiRequest, NextApiResponse } from 'next';

const forbiddenRequest = async (req: NextApiRequest, res: NextApiResponse) => {
  res.status(403).json({ message: 'access request forbidden' });
};

export default forbiddenRequest;
