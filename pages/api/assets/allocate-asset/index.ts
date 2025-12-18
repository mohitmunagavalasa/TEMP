import { ALLOCATE_ASSET } from '../../../../src/utils/middleware/data-queries';
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const assetAllocate = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const formData = req.body.formData;

    DataService.executeQuery(ALLOCATE_ASSET, {
      assetId: formData['asset id'],
      issued_on: formData['issued_on'],
      issued_by: formData['issued_by'],
      issued_by_name: formData['issued_by_label'],
      issued_to_name: formData['issued_to'],
      issued_to_email: formData['issued_to_WorkEmail'],
      issued_to_id: formData['issued_to_EmployeeNumber'] ? formData['issued_to_EmployeeNumber'] : null,
      issued_to_dept: formData['issued_to_Department'] ? formData['issued_to_Department'] : null,
      location: formData['location'],
      notes: JSON.stringify({ allocation_notes: formData['allocation_notes'] }),
      comments: formData['allocation_comments'],
    })
      .then((data: any) => {
        const payload = {
          id: formData['asset id'],
          action: NOTIFICATION_ACTIONS.assetAllocated,
          domainUrl: req.headers.origin as string,
        };
        sendNotification(payload);
        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Asset Allocation UnSuccessful' });
      });
  }
};

export default assetAllocate;
