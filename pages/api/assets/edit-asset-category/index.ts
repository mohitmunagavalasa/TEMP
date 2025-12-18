import { EDIT_ASSET_CATEGORY } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const EditAssetCategory = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'PUT') {
    const formData = req.body.formData;
    const filtered = await DataService.executeQuery(EDIT_ASSET_CATEGORY, {
      actionBy: email,
      actionByName: employeename,
      categoryId: formData['category id'],
      category: formData['category'],
      manufacturer: formData['manufacturer'],
      tagname: formData['tagname'],
      model: formData['model'],
      processor: formData['processor'],
      ram: formData['ram'],
      rom: formData['rom'],
      os: formData['os'],
    });

    if (filtered) {
      res.status(200).json(filtered);
    } else {
      res.status(500).json({ message: `Editing Asset Catgeory Unsuccessful.` });
    }
  }
};

export default EditAssetCategory;
