import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ASSETS_BY_ASSET_CATEGORY_ID } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const assetsByCategoryID = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  // if (req.method === 'POST') {
  const categoryId = req.query['asset-categoryid'];
  const { sortColumn, sortOrder, rowStart, noOfRows, searchString } = req.body;
  const resp = await DataService.executeQuery(GET_ASSETS_BY_ASSET_CATEGORY_ID, {
    categoryId: categoryId,
    sortColumn: sortColumn,
    sortOrder: sortOrder,
    rowStart: rowStart,
    noOfRows: noOfRows,
    searchString: searchString,
  });

  if (resp.length >= 0) {
    res.status(200).json(resp);
  } else {
    res.status(404).json({ message: `No Assets found ` });
  }
  // }
};

export default assetsByCategoryID;
