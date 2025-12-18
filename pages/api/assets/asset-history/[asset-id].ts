import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ASSET_HISTORY } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const assetHistory = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const assetId = req.query['asset-id'];
  if (req.method === 'POST') {
    const { sortColumn, sortOrder, rowStart, noOfRows, searchString } = req.body;

    const resp = await DataService.executeQuery(GET_ASSET_HISTORY, {
      assetId: assetId,
      sortColumn: sortColumn,
      sortOrder: sortOrder,
      rowStart: rowStart,
      noOfRows: noOfRows,
      searchString: searchString,
    });

    if (resp.length > 0) {
      res.status(200).json(resp);
    } else {
      res.status(404).json({ message: `No Asset history found ` });
    }
  }
};

export default assetHistory;
