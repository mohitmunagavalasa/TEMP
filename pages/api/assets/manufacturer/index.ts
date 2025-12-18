import { GET_MANUFACTURER_BY_CATEGORY } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const Manufacturer = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const category = req.body.category;
    const filtered = await DataService.executeQuery(GET_MANUFACTURER_BY_CATEGORY, { category: category });

    if (filtered) {
      res.status(200).json(filtered);
    } else {
      res.status(404).json({ message: `Manufacturer with category: ${category} not found.` });
    }
  }
};

export default Manufacturer;
