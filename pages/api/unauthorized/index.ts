import { NextApiRequest, NextApiResponse } from 'next';

const unauthorized = async (req: NextApiRequest, res: NextApiResponse) => {
  res.status(401).json({ message: 'unauthorized' });
};

export default unauthorized;
