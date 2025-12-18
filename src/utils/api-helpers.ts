// utils/api-helpers.ts
import { NextApiRequest } from 'next';

export interface BasicDetails {
  employeeid?: string;
  employeename?: string;
  email?: string;
  reportingto?: string;
}

export interface AuthorizationDetails {
  department?: string;
  jobtitle?: string;
  hasreportees?: string;
}

const safeParse = <T,>(raw: unknown): T | null => {
  if (typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

/**
 * Get basic details from the middleware-enriched request
 * This data comes from the internal NextInternalRequestMeta, not from client
 */
export function getBasicDetails(req: NextApiRequest): BasicDetails | null {
  // Access the internal metadata that middleware sets
  const meta = (req as any)[Symbol.for('NextInternalRequestMeta')];
  
  if (meta?.invokeQuery?.basicDetails) {
    return safeParse<BasicDetails>(meta.invokeQuery.basicDetails);
  }
  
  // Fallback to req.query (though this might have stale data)
  if (req.query.basicDetails) {
    return safeParse<BasicDetails>(req.query.basicDetails);
  }
  
  return null;
}

/**
 * Get authorization details from the middleware-enriched request
 * This data comes from the internal NextInternalRequestMeta, not from client
 */
export function getAuthorizationDetails(req: NextApiRequest): AuthorizationDetails | null {
  // Access the internal metadata that middleware sets
  const meta = (req as any)[Symbol.for('NextInternalRequestMeta')];
  
  if (meta?.invokeQuery?.authorizationDetails) {
    return safeParse<AuthorizationDetails>(meta.invokeQuery.authorizationDetails);
  }
  
  // Fallback to req.query (though this might have stale data)
  if (req.query.authorizationDetails) {
    return safeParse<AuthorizationDetails>(req.query.authorizationDetails);
  }
  
  return null;
}