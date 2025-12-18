import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { DEALLOCATE_ASSET } from '@utils/middleware/data-queries';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const assetDeAllocate = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  const { asset_id, comment } = req.body;
  DataService.executeQuery(DEALLOCATE_ASSET, { asset_id, comment, actionBy: email, employeeName: employeename })
    .then((data: any) => {
      const response = data[0];
      const payload = {
        id: asset_id,
        action: NOTIFICATION_ACTIONS.assetDeallocated,
        domainUrl: req.headers.origin as string,
        prevEmpEmail: response.PrevEmpMail,
        prevEmpName: response.PrevEmpName,
      };
      sendNotification(payload);
      res.status(200).json(data);
    })
    .catch((err: any) => {
      res.status(500).json({ message: 'Asset De-allocation UnSuccessful' });
    });
};
export default assetDeAllocate;
