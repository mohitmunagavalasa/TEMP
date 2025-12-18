import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ASSET_HISTORY_DETAILS } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const AssetHistoryDetails = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { historyId } = req.body;
    const response = await DataService.executeQuery(GET_ASSET_HISTORY_DETAILS, { historyId: historyId });

    if (response.length > 0) {
      res.status(200).json(response);
    } else {
      res.status(404).json({ message: `No Asset History details  found ` });
    }
  }
};

export default AssetHistoryDetails;
