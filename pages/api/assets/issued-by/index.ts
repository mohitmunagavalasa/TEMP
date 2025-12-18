// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import axios from 'axios';
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ISSUED_BY } from '../../../../src/utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const IssuedBy = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const filtered = await apiProvider
    .getSystemAdmins(req.headers.accesstoken as string)
    .then((data) => {
      return data;
    })
    .catch(() => {
      console.log('fetching reporting employees failed');
    });

  if (filtered) {
    res.status(200).json(filtered);
  } else {
    res.status(500).json({ message: `fetching  employees failed` });
  }
};

export default IssuedBy;
