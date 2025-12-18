// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';
import DataService from '@utils/middleware/data-service';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const IT_OpsLeads = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const filtered = await apiProvider
    .getSystemAdminLeads(req.headers.accesstoken as string)
    .then((data) => {
      return data;
    })
    .catch((err) => {
      console.log(err.message, 'fetching employees failed');
    });
  if (filtered) {
    res.status(200).json(filtered);
  } else {
    res.status(500).json({ message: `IT Ops Leads not found.` });
  }
};

export default IT_OpsLeads;
