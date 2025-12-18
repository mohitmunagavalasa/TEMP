import { CREATE_SERVICE_REQUEST } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const CreateServiceRequest = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeeid, employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const formData = req.body.formData;
    DataService.executeQuery(CREATE_SERVICE_REQUEST, {
      AssetId: formData['asset id'],
      HostName: formData['host_name'],
      EmployeeEmail: email,
      EmployeeName: employeename,
      EmployeeId: employeeid,
      warrantyStatus: formData['warranty_status'],
      ServiceTag: formData['service_tag'],
      Description: formData['description'],
      createdBy: formData['created_by'],
      createdBy_name: formData['created_by_label'],
      createdOn: formData['created_on'],
      resolvedOn: formData['resolved_on'] ? formData['resolved_on'] : null,
      resolvedBy: formData['resolved_by'],
      comments: formData['comments'],
    })
      .then((data: { [key: string]: any }) => {
        const response = data[0];
        const payload = {
          id: response.serviceId,
          action: NOTIFICATION_ACTIONS.serviceRequestCreated,
          domainUrl: req.headers.origin as string,
        };
        sendNotification(payload);
        if (formData['resolved_on']) {
          const payload = {
            id: formData['ServiceId'],
            action: NOTIFICATION_ACTIONS.serviceRequestClosed,
            domainUrl: req.headers.origin as string,
          };
          sendNotification(payload);
        }
        res.status(200).json([]);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Service request creation UnSuccessful' });
      });
  }
};

export default CreateServiceRequest;
