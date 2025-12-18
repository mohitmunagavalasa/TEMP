import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ASSET_DETAILS } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { NextResponse } from 'next/server';

const assetDetails = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { assetId, type } = req.body;
    const response = await DataService.executeQuery(GET_ASSET_DETAILS, { assetId, type });

    if (response.length > 0) {
      res.status(200).json(response);
    } else {
      res.status(404).json({ message: `No Asset details found ` });
    }
  }
};

export default assetDetails;
