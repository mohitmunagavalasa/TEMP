import { DELETE_ASSET } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const DeleteAsset = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department, hasreportees } = JSON.parse(req.query.authorizationDetails as string);
  const { employeename, email, reportingto } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { assetId, comment } = req.body;
    DataService.executeQuery(DELETE_ASSET, {
      assetId,
      comment,
      actionBy: email,
      employeeName: employeename,
    })
      .then(async (data: { [key: string]: any }) => {
        let snaLeadEmail, snaLeadName;
        if (hasreportees) {
          snaLeadEmail = email;
          snaLeadName = employeename;
        } else {
          const empData = await apiProvider.getEmployeeDetails(reportingto, req.headers.accesstoken as string);
          snaLeadEmail = empData.WorkEmail;
          snaLeadName = empData.DisplayName;
        }

        const payload = {
          id: assetId,
          action: NOTIFICATION_ACTIONS.assetDeleted,
          domainUrl: req.headers.origin as string,
          snaLeadEmail: snaLeadEmail,
          snaLeadName: snaLeadName,
        };
        sendNotification(payload);

        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Asset Deletion UnSuccessful' });
      });
  }
};

export default DeleteAsset;
