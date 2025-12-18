import { DELETE_ASSET_CATEGORY } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const DeleteAssetCategory = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { categoryId, comment } = req.body;
    const filtered = await DataService.executeQuery(DELETE_ASSET_CATEGORY, {
      categoryId,
      comment,
      actionBy: email,
      actionByName: employeename,
    });

    if (filtered) {
      res.status(200).json(filtered);
    } else {
      res.status(500).json({ message: `Deleting Asset Category Unsuccessful.` });
    }
  }
};

export default DeleteAssetCategory;
