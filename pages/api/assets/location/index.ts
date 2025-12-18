// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const Location = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const filtered = await apiProvider
    .getLocations(req.headers.accesstoken as string)
    .then((data) => {
      return data;
    })
    .catch((err) => {
      console.log(err.message, 'error while fetching locations');
      return undefined;
    });
  if (filtered) {
    res.status(200).json(filtered);
  } else {
    res.status(404).json({ message: `Location not found.` });
  }
};

export default Location;
