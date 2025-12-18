// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_MODEL_BY_TAGNAME, GET_ROM } from '../../../../src/utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const RomMemory = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const filtered = await DataService.executeQuery(GET_ROM);

  if (filtered) {
    res.status(200).json(filtered);
  } else {
    res.status(404).json({ message: `ROM not found.` });
  }
};

export default RomMemory;
