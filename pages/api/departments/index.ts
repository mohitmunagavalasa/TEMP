import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_DEPARTMENTS } from '@utils/middleware/data-queries';

const departments = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const resp = await DataService.executeQuery(GET_DEPARTMENTS);
    res.status(200).json(resp);
  }
};

export default departments;
