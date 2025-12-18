import { DEAFAULT_EMPLOYEE_FILTER } from './constants';
import { EMPLOYEE_ROLES } from './constants';
import { departmentConverter } from './converters/department-converter';
import { emailToNameConverter } from './converters/email-to-name-converter';
import { Queue } from './queue';

type objectType = { [key: string]: any };

type API_ENDPOINTS_Type = {
  userDetailsByToken: { url: string };
  employeeDetails: { url: string };
  activeEmployees: { url: string };
  allReportees: { url: string };
  reportingToEmployees: { url: string };
  locations: { url: string };
  employeesFilter: { url: string };
};

// const API_ENDPOINTS: API_ENDPOINTS_Type = {
//   userDetailsByToken: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/me` },
//   employeeDetails: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/employee` },
//   activeEmployees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/employee/all-active` },
//   allReportees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/getEntityData` },
//   reportingToEmployees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/employee/recursiveReportingEmployees` },
//   locations: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/locations/all` },
//   employeesFilter: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/e-api/getEntityData` },
// };

const API_ENDPOINTS: API_ENDPOINTS_Type = {
  userDetailsByToken: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Employee/GetMyDetails` },
  employeeDetails: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Employee/GetBasicEmployeeDetailsByID` },
  activeEmployees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Employee/GetAllEmployees` },
  allReportees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Organization/GetReportees` },
  reportingToEmployees: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Organization/GetAllReportingManagers` },
  locations: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Location/GetLocationList` },
  employeesFilter: { url: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/Employee/GetAllEmployees` },
};

class DefaultAPIs {
  getUserDetailsByToken(accessToken?: string, origin?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for user details by token');
  }

  getEmployeeDetails(employeeId: string | number, accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for employee details');
  }

  getActiveEmployees(accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for active employees');
  }

  getAllReportees(employeeId: string | number, accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for all reportees');
  }

  getReportingToEmployees(employeeId: string | number, accessToken?: string): Promise<Response | { [key: string]: string }[]> {
    return Promise.reject('no api endpoint provided for reporting to employees');
  }

  getSystemAdminLeads(accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for employees filter');
  }

  getSystemAdmins(accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for employees filter');
  }

  getLocations(accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for locations');
  }

  getAllEmployeesOfDepartment(departmentId: string | number | undefined, accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for employees department filter');
  }

  getAllEmployees(accessToken?: string): Promise<Response> {
    return Promise.reject('no api endpoint provided for getting all employees');
  }
}

class E_API_Provider extends DefaultAPIs {
  getUserDetailsByToken(accessToken?: string, origin?: string): Promise<Response> {
    if (!API_ENDPOINTS.userDetailsByToken?.url) return super.getUserDetailsByToken('');
    const endpointUrl = API_ENDPOINTS.userDetailsByToken.url;
    const url = origin && endpointUrl.startsWith('/') ? new URL(endpointUrl, origin).toString() : endpointUrl;
    return fetch(url, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        if (!res.DisplayName) {
          const nameFromEmail = emailToNameConverter(res.WorkEmail as string);
          return { ...res, DisplayName: nameFromEmail };
        }
        return res;
      });
  }

  getEmployeeDetails(employeeId: string | number, accessToken?: string): Promise<any> {
    if (!API_ENDPOINTS.employeeDetails?.url) return super.getEmployeeDetails(0, '');
    return fetch(API_ENDPOINTS.employeeDetails.url + '/' + employeeId, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data;
      });
  }

  getActiveEmployees(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.activeEmployees?.url) return super.getActiveEmployees('');
    return fetch(API_ENDPOINTS.activeEmployees.url, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data.map(
          (eachEmployee: { EmployeeNumber: string; DisplayName: string; WorkEmail: string; Department: string } & objectType) => {
            return {
              EmployeeNumber: eachEmployee.EmployeeNumber,
              DisplayName: eachEmployee.DisplayName,
              WorkEmail: eachEmployee.WorkEmail,
              Department: eachEmployee.Department,
            };
          },
        );
      });
  }

  async getAllReportees(employeeId: string | number, accessToken?: string): Promise<any> {
    if (!API_ENDPOINTS.allReportees?.url) return super.getAllReportees(0, '');
    const recursiveReportees = [];
    const queue = new Queue();
    queue.enqueue({
      EmployeeNumber: employeeId,
    });
    while (!queue.isEmpty()) {
      const removedItem = queue.dequeue();
      recursiveReportees.push(removedItem);
      await fetch(API_ENDPOINTS.allReportees.url, {
        method: 'POST',
        body: JSON.stringify({
          entityName: 'Employee',
          fields: ['EmployeeNumber', 'DisplayName', 'WorkEmail', 'ReportingTo'],
          filterQuery: { ReportingTo: removedItem.EmployeeNumber },
        }),
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.E_API_SECRET_TOKEN ? { 'e-api-secret-token': process.env.E_API_SECRET_TOKEN } : {}),
          ...(process.env.NEXT_PUBLIC_SSO_CLIENT_ID ? { 'client-id': process.env.NEXT_PUBLIC_SSO_CLIENT_ID } : {}),
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('HTTP status code: ' + response.status);
          }
          return response.json();
        })
        .then((res) => {
          if (res.status == 201) {
            const employees = res.data?.data;
            employees.map((employee: { [key: string]: any }) => {
              queue.enqueue(employee);
            });
          }
        });
    }
    recursiveReportees.shift();
    return recursiveReportees;
  }

  getReportingToEmployees(employeeId: string | number, accessToken?: string): Promise<Response | { [key: string]: string }[]> {
    if (!API_ENDPOINTS.reportingToEmployees?.url) return super.getReportingToEmployees(0, '');
    return fetch(API_ENDPOINTS.reportingToEmployees.url + '/' + employeeId, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data;
      });
  }

  getSystemAdminLeads(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getSystemAdminLeads('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        entityName: 'Employee',
        fields: ['WorkEmail', 'DisplayName'],
        filterQuery: { JobTitle: 'Lead IT Ops' },
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.E_API_SECRET_TOKEN ? { 'e-api-secret-token': process.env.E_API_SECRET_TOKEN } : {}),
        ...(process.env.NEXT_PUBLIC_SSO_CLIENT_ID ? { 'client-id': process.env.NEXT_PUBLIC_SSO_CLIENT_ID } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data;
      });
  }

  getSystemAdmins(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getSystemAdmins('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        entityName: 'Employee',
        fields: ['EmployeeNumber', 'DisplayName', 'WorkEmail'],
        filterQuery: { Department: EMPLOYEE_ROLES.IT_Ops },
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(process.env.E_API_SECRET_TOKEN ? { 'e-api-secret-token': process.env.E_API_SECRET_TOKEN } : {}),
        ...(process.env.NEXT_PUBLIC_SSO_CLIENT_ID ? { 'client-id': process.env.NEXT_PUBLIC_SSO_CLIENT_ID } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data;
      });
  }

  getLocations(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.locations?.url) return super.getLocations('');
    return fetch(API_ENDPOINTS.locations.url, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return res.data?.data;
      });
  }
}

class HRMS_API_Provider extends DefaultAPIs {
  getUserDetailsByToken(accessToken?: string, origin?: string): Promise<any> {
    if (!API_ENDPOINTS.userDetailsByToken.url) return super.getUserDetailsByToken('');
    const endpointUrl = API_ENDPOINTS.userDetailsByToken.url;
    const url = origin && endpointUrl.startsWith('/') ? new URL(endpointUrl, origin).toString() : endpointUrl;
    return fetch(url, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return {
          EmployeeNumber: res.data.employeeKey,
          DisplayName: res.data.name || emailToNameConverter(res.data.email),
          WorkEmail: res.data.email,
          DepartmentId: res.data.departmentID,
          Department: departmentConverter(res.data.department),
          JobTitle: res.data.jobTitle,
          ReportingTo: res.data.reportingToEmployeeKey,
        };
      })
      .catch((err) => {
        console.log('user details api provider method', err);
        return {
          EmployeeNumber: '',
          DisplayName: '',
          WorkEmail: '',
          Department: '',
          JobTitle: '',
          ReportingTo: '',
        };
      });
  }

  getEmployeeDetails(employeeId: string | number, accessToken?: string): Promise<any> {
    if (!API_ENDPOINTS.employeeDetails?.url) return super.getEmployeeDetails(0, '');
    return fetch(API_ENDPOINTS.employeeDetails.url + '?employeeKey=' + employeeId, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((res) => {
        return {
          EmployeeNumber: res.data.employeeKey,
          EmployeeName: res.data.name,
          email: res.data.email,
          WorkEmail: res.data.email,
          Department: departmentConverter(res.data.department),
          JobTitle: res.data.jobTitle,
          ReportingTo: res.data.reportingToEmployeeKey,
        };
      });
  }

  getActiveEmployees(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.activeEmployees?.url) return super.getActiveEmployees('');
    return fetch(API_ENDPOINTS.activeEmployees.url, {
      method: 'POST',
      body: JSON.stringify({}),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }

        return response.json();
      })
      .then((data) => {
        const castedData = data.data.results?.map(
          (eachEmployee: { employeeKey: string; name: string; email: string; department: string } & objectType) => {
            return {
              EmployeeNumber: eachEmployee.employeeKey,
              DisplayName: eachEmployee.name,
              WorkEmail: eachEmployee.email,
              Department: departmentConverter(eachEmployee.department),
            };
          },
        );
        return castedData;
      });
  }

  async getAllReportees(employeeId: string | number, accessToken?: string): Promise<any> {
    if (!API_ENDPOINTS.allReportees?.url) return super.getAllReportees(0, '');

    try {
      const response = await fetch(API_ENDPOINTS.allReportees.url + '?employeeKey=' + employeeId, {
        method: 'GET',
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('HTTP status code: ' + response.status);
        }
        console.log('getAllReportees failed', response.status);
        return [];
      }

      const data = await response.json();
      const castedData = data.data?.map(
        (eachEmployee: { employeeKey: string; name: string; email: string; reportingToEmployeeKey: string } & objectType) => {
          return {
            EmployeeNumber: eachEmployee.employeeKey,
            DisplayName: eachEmployee.name,
            WorkEmail: eachEmployee.email,
            ReportingTo: eachEmployee.reportingToEmployeeKey,
          };
        },
      );
      console.log('getAllReportees passed')
      return castedData || [];
    } catch (error) {
      console.log('getAllReportees failed', error);
      return [];
    }
  }

  async getReportingToEmployees(employeeId: string | number, accessToken?: string): Promise<Response | { [key: string]: string }[]> {
    if (API_ENDPOINTS.reportingToEmployees?.url) {
      return fetch(API_ENDPOINTS.reportingToEmployees.url + '?employeeKey=' + employeeId, {
        method: 'GET',
        headers: {
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('HTTP status code: ' + response.status);
          }

          return response.json();
        })
        .then((data) => {
          const castedData = data.data?.map((eachEmployee: { employeeKey: string; name: string; email: string } & objectType) => {
            return {
              EmployeeNumber: eachEmployee.employeeKey,
              DisplayName: eachEmployee.name,
              WorkEmail: eachEmployee.email,
            };
          });
          return castedData || [];
        });
    } else if (!API_ENDPOINTS.reportingToEmployees?.url && API_ENDPOINTS.employeeDetails?.url) {
      const recursiveReportingToEmployees: { [key: string]: string }[] = [];
      const currentEmployeeId = employeeId;
      while (currentEmployeeId) {
        await fetch(API_ENDPOINTS.employeeDetails.url + '?employeeKey=' + currentEmployeeId, {
          method: 'GET',
          headers: {
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error('HTTP status code: ' + response.status);
            }

            return response.json();
          })
          .then((employeeDetails) => {
            recursiveReportingToEmployees.push({
              EmployeeNumber: employeeDetails.employeeKey,
              EmployeeName: employeeDetails.name,
              WorkEmail: employeeDetails.email,
            });
          });
      }
      return recursiveReportingToEmployees;
    }
    return super.getReportingToEmployees(0, '');
  }

  getSystemAdminLeads(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getSystemAdminLeads('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          search: '',
          jobTitleIDs: [19, 20, 22],
          gradeIDs: [],
          businessUnits: [],
          businessUnitIDs: [],
          locationIDs: [],
          departmentIDs: [11],
          status: true,
          isGrid: true,
        },
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((data) => {
        const castedData = data.data.results?.map((eachEmployee: { employeeKey: string; name: string; email: string } & objectType) => {
          return {
            EmployeeNumber: eachEmployee.employeeKey,
            DisplayName: eachEmployee.name,
            WorkEmail: eachEmployee.email,
          };
        });
        return castedData || [];
      });
  }

  getSystemAdmins(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getSystemAdmins('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          search: '',
          jobTitleIDs: [],
          gradeIDs: [],
          businessUnits: [],
          businessUnitIDs: [],
          locationIDs: [],
          departmentIDs: [11],
          status: true,
          isGrid: true,
        },
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((data) => {
        const castedData = data.data.results?.map((eachEmployee: { employeeKey: string; name: string; email: string } & objectType) => {
          return {
            EmployeeNumber: eachEmployee.employeeKey,
            DisplayName: eachEmployee.name,
            WorkEmail: eachEmployee.email,
          };
        });
        return castedData || [];
      });
  }

  getLocations(accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.locations?.url) return super.getLocations('');
    return fetch(API_ENDPOINTS.locations.url, {
      method: 'GET',
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((data) => {
        const castedData = data.data?.map((eachLocation: { id: number; name: string; code: string } & objectType) => {
          return { id: eachLocation.id, locationName: eachLocation.name, code: eachLocation.code };
        });
        return castedData;
      });
  }

  getAllEmployeesOfDepartment(departmentId: string | number | undefined, accessToken?: string): Promise<Response> {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getAllEmployeesOfDepartment('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          search: '',
          jobTitleIDs: [],
          gradeIDs: [],
          businessUnits: [],
          businessUnitIDs: [],
          locationIDs: [],
          departmentIDs: [departmentId],
          status: true,
          isGrid: true,
        },
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((data) => {
        const castedData = data.data.results?.map((eachEmployee: { employeeKey: string; name: string; email: string } & objectType) => {
          return {
            EmployeeNumber: eachEmployee.employeeKey,
            DisplayName: eachEmployee.name,
          };
        });
        return castedData || [];
      });
  }

  getAllEmployees(accessToken?: string) {
    if (!API_ENDPOINTS.employeesFilter?.url) return super.getAllEmployees('');
    return fetch(API_ENDPOINTS.employeesFilter.url, {
      method: 'POST',
      body: JSON.stringify({
        filter: DEAFAULT_EMPLOYEE_FILTER,
      }),
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('HTTP status code: ' + response.status);
        }
        return response.json();
      })
      .then((data) => {
        const castedData = data.data.results?.map((eachEmployee: { employeeKey: string; name: string; email: string } & objectType) => {
          return {
            employeeNumber: eachEmployee.employeeKey,
            displayName: eachEmployee.name,
            employeeEmail: eachEmployee.email,
            fullDisplayName: `${eachEmployee.employeeKey} - ${eachEmployee.name}`,
          };
        });
        return castedData || [];
      });
  }
}

class API_Provider {
  apiMethods = new DefaultAPIs();

  constructor() {
    if (process.env.NEXT_PUBLIC_API_PROVIDER_NAME == 'E-API') this.apiMethods = new E_API_Provider();
    else if (process.env.NEXT_PUBLIC_API_PROVIDER_NAME == 'HRMS') this.apiMethods = new HRMS_API_Provider();
  }

  getUserDetailsByToken(accessToken?: string, origin?: string): Promise<any> {
    return this.apiMethods.getUserDetailsByToken(accessToken, origin);
  }

  getEmployeeDetails(employeeId: string | number, accessToken?: string): Promise<any> {
    return this.apiMethods.getEmployeeDetails(employeeId, accessToken);
  }

  getActiveEmployees(accessToken?: string): Promise<any> {
    return this.apiMethods.getActiveEmployees(accessToken);
  }

  getAllReportees(employeeId: string | number, accessToken?: string): Promise<any> {
    return this.apiMethods.getAllReportees(employeeId, accessToken);
  }

  getReportingToEmployees(employeeId: string | number, accessToken?: string): Promise<any> {
    return this.apiMethods.getReportingToEmployees(employeeId, accessToken);
  }

  getSystemAdminLeads(accessToken?: string): Promise<any> {
    return this.apiMethods.getSystemAdminLeads(accessToken);
  }

  getSystemAdmins(accessToken?: string): Promise<any> {
    return this.apiMethods.getSystemAdmins(accessToken);
  }

  getLocations(accessToken?: string): Promise<any> {
    return this.apiMethods.getLocations(accessToken);
  }
  getAllEmployeesOfDepartment(departmentId: string | number | undefined, accessToken?: string): Promise<any> {
    return this.apiMethods.getAllEmployeesOfDepartment(departmentId, accessToken);
  }

  getAllEmployees(accessToken?: string): Promise<any> {
    return this.apiMethods.getAllEmployees(accessToken);
  }
}

export const apiProvider = new API_Provider();
