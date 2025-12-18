import { apiProvider } from '@utils/api-provider';
import { emailToNameConverter } from '@utils/converters/email-to-name-converter';
import { NextRequest, NextResponse } from 'next/server';

export async function proxy(req: NextRequest) {
  const forbiddenRequest_Pathname = (process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/forbidden-request';
  const unauthorized_Pathname = (process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/unauthorized';

  const access_token = req.headers.get('accesstoken');
  if (req.nextUrl.pathname.includes('/api/forbidden-request') || req.nextUrl.pathname.includes('/api/unauthorized')) {
    return NextResponse.next();
  }

  try {
    let userDetails = await apiProvider.getUserDetailsByToken(access_token || undefined, req.nextUrl.origin);
    console.log("hi16", userDetails);
    
    if (!userDetails?.WorkEmail) {
      const tokenCheckerResponse = await fetch(`${process.env.NEXT_PUBLIC_SSO_ISSUER}/me`, {
        method: 'GET',
        headers: {
          authorization: `Bearer ${access_token}`,
        },
      });
      const jsonResponse = await tokenCheckerResponse.json();
      console.log("hi25", jsonResponse);
      if (jsonResponse.email) {
        userDetails = { ...userDetails, WorkEmail: jsonResponse.email, DisplayName: emailToNameConverter(jsonResponse.email) };
      }
    }

    if (userDetails?.WorkEmail) {
      const requestEmail = req.headers.get('email');
      if (!requestEmail || userDetails.WorkEmail === requestEmail) {
        // Clone the URL and set query parameters
        const url = req.nextUrl.clone();
        
        // Set the enriched data in query params
        url.searchParams.set(
          'authorizationDetails',
          JSON.stringify({
            department: userDetails.Department,
            jobtitle: userDetails.JobTitle,
            hasreportees: req.headers.get('hasreportees'),
          }),
        );
        
        url.searchParams.set(
          'basicDetails',
          JSON.stringify({
            employeeid: userDetails.EmployeeNumber,
            employeename: userDetails.DisplayName,
            email: userDetails.WorkEmail,
            reportingto: userDetails.ReportingTo,
          }),
        );
        
        console.log("hi50", url.toString(), "\n\n\n", "hii50");
        
        // Use rewrite to internal URL (not visible to client)
        return NextResponse.rewrite(url);
      } else {
        return NextResponse.redirect(new URL(forbiddenRequest_Pathname, req.url));
      }
    }
    return NextResponse.redirect(new URL(unauthorized_Pathname, req.url));
  } catch (error) {
    console.log('error in middleware', error);
    return NextResponse.redirect(new URL(unauthorized_Pathname, req.url));
  }
}

export const config = { matcher: ['/api/:path*'] };