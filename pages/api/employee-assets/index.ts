import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { EMPLOYEE_ASSETS } from '@utils/middleware/data-queries';

const EmployeeAssets = async (req: NextApiRequest, res: NextApiResponse) => {
  let email: string | undefined;
  const basicDetailsRaw = req.query.basicDetails;
  console.log("hi8", req.query);
  if (typeof basicDetailsRaw === 'string') {
    try {
      email = JSON.parse(basicDetailsRaw)?.email;
    } catch (_) {
      email = undefined;
    }
  }
  if (!email) {
    const headerEmail = req.headers.email;
    if (typeof headerEmail === 'string') email = headerEmail;
    console.log("hi19", email)
  }
  if (!email) return res.status(400).json({ message: 'Missing employee email' });
  if (req.method === 'GET') {
    const resp = await DataService.executeQuery(EMPLOYEE_ASSETS, { empId: email });
    if (resp.length > 0) {
      const computed = resp.map((assetDetails: { [key: string]: any }) => {
        let combination = '';
        if (assetDetails.Category && assetDetails.asset_id) combination = `${assetDetails.Category} - ${assetDetails.asset_id}`;
        return { ...assetDetails, category_asset_id_combination: combination };
      });
      return res.status(200).json(computed);
    }
    if (resp.length == 0) return res.status(200).json(resp);
    res.status(500).json({ message: `fetching employee assets failed` });
  }
};

export default EmployeeAssets;
