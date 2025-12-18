import { EDIT_ASSET } from '../../../../src/utils/middleware/data-queries';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';

const EditAsset = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeename } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'PUT') {
    const formData = req.body.formData;
    DataService.executeQuery(EDIT_ASSET, {
      assetId: formData['asset id'],
      category: formData['category'],
      manufacturer: formData['manufacturer'],
      tagname: formData['tagname'],
      model: formData['model'],
      owner: formData['sna_lead'],
      sna_lead_name: formData['sna_lead_label'],
      service_tag: formData['service_tag'],
      unit: formData['unit'],
      asset_condition: formData['asset_condition'],
      employee_name: employeename,
      issued_on: formData['issued_on'] ? formData['issued_on'] : null,
      issued_by: formData['issued_by'],
      issued_by_name: formData['issued_by_label'] ? formData['issued_by_label'] : null,
      issued_to_email: formData['issued_to_WorkEmail'] ? formData['issued_to_WorkEmail'] : null,
      issued_to_id: formData['issued_to_EmployeeNumber'] ? formData['issued_to_EmployeeNumber'] : null,
      issued_to_dept: formData['issued_to_Department'] ? formData['issued_to_Department'] : null,
      issued_to_name: formData['issued_to'],
      location: formData['location'],
      processor: formData['processor'],
      ram: formData['ram'],
      rom: formData['rom'],
      os: formData['os'],
      invoice_number: formData['invoice_number'],
      invoice_date: formData['invoice_date'] ? formData['invoice_date'] : null,
      purchase_date: formData['purchase_date'] ? formData['purchase_date'] : null,
      warranty_start_date: formData['warranty_start_date'] ? formData['warranty_start_date'] : null,
      warranty_end_date: formData['warranty_end_date'] ? formData['warranty_end_date'] : null,
      purpose_of_asset: formData['purpose_of_asset'],
      vendor: formData['vendor'],
      mac_address: formData['mac_address'],
      major_softwares: formData['major_softwares_on_asset'],
      notes: JSON.stringify({
        allocation_notes: formData['allocation_notes'],
        other_notes: formData['other_notes'],
      }),
      comments: `${formData['comments']}`,
    })
      .then((data: any) => {
        if (!formData['allocated'] && formData['issued_to']) {
          const payload = {
            id: formData['asset id'],
            action: NOTIFICATION_ACTIONS.assetAllocated,
            domainUrl: req.headers.origin as string,
          };
          sendNotification(payload);
        }
        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Edit Asset UnSuccessful' });
      });
  }
};

export default EditAsset;
