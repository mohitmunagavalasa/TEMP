// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import axios from 'axios';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const IssuedTo = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const result = await apiProvider
    .getActiveEmployees(req.headers.accesstoken as string)
    .then((data) => {
      return data;
    })
    .catch((err) => {
      console.log(err.message, 'fetching employees failed');
      return undefined;
    });

  if (result) {
    res.status(200).json(result);
  } else {
    res.status(500).json({ message: `fetching  employees failed` });
  }
};

export default IssuedTo;
