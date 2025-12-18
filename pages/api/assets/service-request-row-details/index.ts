import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_SERVICE_REQUEST_ROW_DETAILS } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';

const ServiceRequestDetails = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'POST') {
    const { serviceId } = req.body;
    const response = await DataService.executeQuery(GET_SERVICE_REQUEST_ROW_DETAILS, { serviceId: serviceId });

    if (response.length > 0) {
      res.status(200).json(response);
    } else {
      res.status(404).json({ message: `No Service Request details  ` });
    }
  }
};

export default ServiceRequestDetails;
