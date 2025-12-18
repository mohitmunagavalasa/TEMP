import DataService from '@utils/middleware/data-service';
import { GET_MAIL } from '@utils/middleware/data-queries';
import { departmentConverter } from '@utils/converters/department-converter';

type iPayload = {
  id: number;
  action: string;
  domainUrl: string;
  snaLeadEmail?: string;
  snaLeadName?: string;
  prevEmpEmail?: string;
  prevEmpName?: string;
};

export async function sendNotification({ id, action, domainUrl, snaLeadEmail, snaLeadName, prevEmpEmail, prevEmpName }: iPayload) {
  try {
    const emailDetails = await DataService.executeQuery(GET_MAIL, {
      id,
      action,
      snaLeadEmail: snaLeadEmail ? snaLeadEmail : null,
      snaLeadName: snaLeadName ? snaLeadName : null,
      prevEmpEmail: prevEmpEmail ? prevEmpEmail : null,
      prevEmpName: prevEmpName ? prevEmpName : null,
    });

    for (let i = 0; i < emailDetails.length; i = i + 1) {
      const htmlImage = process.env.NEXT_PUBLIC_ORG_EMAIL_LOGO
        ? `<td style="text-align: center; background-color: #f4f4f4;">
              <img src="${process.env.NEXT_PUBLIC_ORG_EMAIL_LOGO}" height="25" width="80" alt="logo" />
            </td>`
        : '';
      let temphtmlBody = emailDetails[i].body
        .replace('{{domainUrl}}', `${domainUrl}${process.env.VIEW_DETAILS_IN_MAIL}`)
        .replace('{{approveUrl}}', `${domainUrl}${process.env.VIEW_DETAILS_IN_MAIL}/tickets/team/approve`);
      temphtmlBody = temphtmlBody.replace(/IT Ops|Admin|HR/g, (matched: string) => departmentConverter(matched));
      const htmlBody = temphtmlBody.replace('{{Logo}}', htmlImage);

      const toEmails = emailDetails[i].toemail.split(',');
      const recipientEmails = [];
      for (let e = 0; e < toEmails.length; e++) {
        recipientEmails.push({ email: toEmails[e] });
      }

      const emailNotification = await fetch(process.env.EMAIL_BASE_URL + '/sendEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromName: `${process.env.NEXT_PUBLIC_ORG_NAME ? process.env.NEXT_PUBLIC_ORG_NAME + ' | ' : ''}Quixr`,
          fromEmail: process.env.EMAIL_ID as string,
          ...(recipientEmails.length > 0 && {
            to: [...recipientEmails],
          }),
          ...(emailDetails[i].ccmail && {
            cc: [
              {
                email: emailDetails[i].ccmail,
              },
            ],
          }),
          subject: emailDetails[i].subject,
          body: htmlBody,
          smtp: {
            userName: process.env.EMAIL_ID,
            password: process.env.EMAIL_PASSWORD,
            host: process.env.EMAIL_HOST,
            useSSL: false,
            port: process.env.EMAIL_PORT,
          },
        }),
      })
        .then((res) => {
          if (!res.ok) {
            const err = new Error('HTTP status code: ' + res.status);
            throw err;
          }
          console.log('email sent');
        })
        .catch((err) => {
          console.log('email error', err);
        });
    }
  } catch (err) {
    console.log('error at fetching email data', err);
  }
}
