import { UPDATE_ASSET_CATEGORY_STATUS } from '../../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const CategoryApprovalStatus = async (req: NextApiRequest, res: NextApiResponse) => {
  const { employeename, email } = JSON.parse(req.query.basicDetails as string);
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { categoryId, pendingCategoryStatus, comment } = req.body;
    DataService.executeQuery(UPDATE_ASSET_CATEGORY_STATUS, {
      categoryId,
      pendingCategoryStatus,
      comment,
      actionBy: email,
      actionByName: employeename,
    })
      .then((data: any) => {
        const payload = {
          id: categoryId,
          action: pendingCategoryStatus === 'Approve' ? NOTIFICATION_ACTIONS.categoryApproved : NOTIFICATION_ACTIONS.categoryDeclined,
          domainUrl: req.headers.origin as string,
        };
        sendNotification(payload);
        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Asset Category status not updated' });
      });
  }
};

export default CategoryApprovalStatus;
