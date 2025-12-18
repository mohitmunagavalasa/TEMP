import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_SERVICE_REQUESTS_BY_ID } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const serviceRequests = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const { sortColumn, sortOrder, rowStart, noOfRows, searchString } = req.body;
  const assetId = req.query['asset-id'];
  if (req.method === 'POST') {
    const resp = await DataService.executeQuery(GET_SERVICE_REQUESTS_BY_ID, {
      assetId: assetId,
      sortColumn: sortColumn,
      sortOrder: sortOrder,
      rowStart: rowStart,
      noOfRows: noOfRows,
      searchString: searchString,
    });

    if (resp.length >= 0) {
      res.status(200).json(resp);
    } else {
      res.status(404).json({ message: `No Service Request found` });
    }
  }
};

export default serviceRequests;
