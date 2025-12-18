type requiredPermissionsType = {
  departments: string[];
  roles: string[];
};

type appLevelRolesType = {
  [appLevelRoleName: string]: requiredPermissionsType;
};

type apiRouteType = {
  id: string;
  url: string;
  permissionType?: 'department' | 'roles';
  requiredPermissions: requiredPermissionsType;
};

export enum SCREEN_PERMISSIONS {
  IT_Ops = 'IT OPS',
  HR = 'HR',
  ADMIN = 'ADMIN',
  FINANCE = 'FINANCE',
  LEAD = 'LEAD',
}

export enum EMPLOYEE_ROLES {
  IT_Ops = 'IT Ops',
  HR = 'HR',
  Admin = 'Admin',
  Finance = 'Finance',
}

export enum NOTIFICATION_TYPES {
  SUCCESS = 'success',
  ERROR = 'error',
  INFO = 'info',
  WARNING = 'warning',
}

export enum REQUEST_TICKET_TYPES {
  SELF = 'Request for Self',
  OTHERS = 'Request for Others',
}

export enum REQUEST_TICKET_TYPE_ID {
  SELF = '1',
  OTHERS = '2',
}

export enum TICKET_PRIORITY_IDS {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
}

export enum TICKET_STATUS {
  ACTIVE = 'Active',
  TODO = 'ToDo',
  HOLD = 'Hold',
  IN_PROGRESS = 'In-Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}
export const NOTIFICATION_MESSAGES = {
  TICKET_ASSIGNMENT_SUCCESS: 'Ticket assigned successfully.',
  TICKET_ASSIGNMENT_ERROR: 'Failed to assign ticket.',
  TICKET_PRIORITY_UPDATE_SUCCESS: 'Ticket priority updated successfully.',
  TICKET_PRIORITY_UPDATE_ERROR: 'Failed to update ticket priority.',
};

export const ENABLE_ASSET_MANAGEMENT = false;

export enum DEPARTMENT_CONVERETER_LEVEL {
  UI = 'UI',
  API = 'API',
}

export const DEAFAULT_EMPLOYEE_FILTER = {
  search: '',
  jobTitleIDs: [],
  gradeIDs: [],
  businessUnits: [],
  businessUnitIDs: [],
  locationIDs: [],
  departmentIDs: [],
  status: true,
  isGrid: true,
};

export const APP_LEVEL_ROLES: appLevelRolesType = {
  DEPARTMENT_LEVEL: {
    departments: [SCREEN_PERMISSIONS.IT_Ops, SCREEN_PERMISSIONS.HR, SCREEN_PERMISSIONS.FINANCE, SCREEN_PERMISSIONS.ADMIN],
    roles: [],
  },
  IT_Ops_LEAD: {
    // only IT Ops who is also a lead
    departments: [SCREEN_PERMISSIONS.IT_Ops],
    roles: [SCREEN_PERMISSIONS.LEAD],
  },
  IT_Ops: {
    // only IT Ops irrespective of any role
    departments: [SCREEN_PERMISSIONS.IT_Ops],
    roles: [],
  },
  LEAD: {
    // Team lead irrespective of any department
    departments: [],
    roles: [SCREEN_PERMISSIONS.LEAD],
  },
  EMPLOYEE: {
    departments: [], // no permission required i.e allow all departments.
    roles: [], // no permission required i.e allow all roles.
  },
};

export const SCREEN_CATEGORIES = [
  {
    id: 'Organization',
    label: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'MyTeam',
    label: 'My Team',
    requiredPermissions: APP_LEVEL_ROLES.LEAD,
  },
  {
    id: 'Self',
    label: 'Self',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
];

export const APP_SCREENS = [
  {
    id: 'Active',
    label: 'Active Tickets',
    url: '/tickets/active',
    // style: ' border-blue-300 bg-blue-200 ',
    style: ' border-blue-300 ',
    categoryId: 'Self',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'Approval',
    label: 'Approval Pending',
    url: '/tickets/pending',
    // style: ' border-red-300 bg-red-200 ',
    style: ' border-red-300 ',
    categoryId: 'Self',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'History',
    label: 'Tickets History ',
    url: '/tickets/history',
    // style: ' border-purple-300 bg-purple-200 ',
    style: ' border-purple-300 ',
    categoryId: 'Self',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'Assigned',
    label: 'Assigned Tickets',
    url: '/tickets/assigned',
    // style: ' border-orange-300 bg-orange-200 ',
    style: ' border-orange-300 ',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'Unassigned',
    label: 'Unassigned Tickets',
    url: '/tickets/unassigned',
    // style: ' border-yellow-300 bg-yellow-200 ',
    style: ' border-yellow-300 ',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'Allocated',
    label: 'Allocated Tickets',
    url: '/tickets/allocated',
    // style: ' border-teal-300 bg-teal-200 ',
    style: ' border-teal-300 ',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'Completed',
    label: 'Completed Tickets',
    url: '/tickets/completed',
    // style: ' border-green-400 bg-green-300 ',
    style: ' border-green-400 ',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'Cancelled',
    label: 'Cancelled Tickets',
    url: '/tickets/cancelled',
    // style: ' border-green-400 bg-green-300 ',
    style: ' border-red-400 ',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'AllTickets',
    label: 'All Tickets',
    url: '/tickets/all',
    style: 'border-pink-200',
    categoryId: 'Organization',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'TeamApprovals',
    label: 'Team Approvals',
    url: '/tickets/team/approve',
    // style: ' border-cyan-400 bg-cyan-300 ',
    style: ' border-cyan-400 ',
    categoryId: 'MyTeam',
    requiredPermissions: APP_LEVEL_ROLES.LEAD,
  },
  {
    id: 'TeamActive',
    label: 'Active Tickets',
    url: '/tickets/team/active',
    // style: ' border-lime-300 bg-lime-200 ',
    style: ' border-lime-300 ',
    categoryId: 'MyTeam',
    requiredPermissions: APP_LEVEL_ROLES.LEAD,
  },
  {
    id: 'TeamHistory',
    label: 'Tickets History ',
    url: '/tickets/team/history',
    // style: ' border-indigo-400 bg-indigo-300 ',
    style: ' border-indigo-400 ',
    categoryId: 'MyTeam',
    requiredPermissions: APP_LEVEL_ROLES.LEAD,
  },
];

export const ASSET_MANAGEMENT_SCREENS = [
  {
    id: 'AssetCategories',
    label: 'Asset Categories',
    url: '/assets-dashboard/asset-categories-list',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'AssetsByCatgeory',
    label: 'Assets',
    url: '/assets-dashboard/assets-list',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'AssetsByCategory',
    label: 'Assets',
    url: '/assets-dashboard/assets-list/category',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'ServiceRequests',
    label: 'Service Requests',
    url: '/assets-dashboard/service-requests',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'EmployeeAssets',
    label: 'Employee Assets',
    url: '/employee-assets',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'AssetHistory',
    label: 'Asset History',
    url: '/asset-history',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'PendingAssetCategories',
    label: 'Pending Categories',
    url: '/assets-dashboard/pending-asset-categories',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops_LEAD,
  },
];

export const SIDEBAR_MENU_OPTIONS = [
  {
    id: 'Dashboard',
    label: 'Quixr',
    optionType: 'mainOption',
    url: '/dashboard',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'NewTicket',
    label: 'New Ticket',
    optionType: 'subOption',
    url: '/tickets/new',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'ActiveTickets',
    label: 'Active Tickets',
    optionType: 'subOption',
    url: '/tickets/active',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'ApproveTickets',
    label: 'Approve Tickets',
    optionType: 'subOption',
    url: '/tickets/team/approve',
    requiredPermissions: APP_LEVEL_ROLES.LEAD,
  },
  {
    id: 'AssignedTickets',
    label: 'Assigned Tickets',
    optionType: 'subOption',
    url: '/tickets/assigned',
    requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
  },
  {
    id: 'TicketsHistory',
    label: 'Tickets History',
    optionType: 'subOption',
    url: '/tickets/history',
    requiredPermissions: APP_LEVEL_ROLES.EMPLOYEE,
  },
  {
    id: 'AssetManagement',
    label: 'Asset Management',
    optionType: 'mainOption',
    url: '/assets-dashboard/asset-categories-list',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'AssetCatgories',
    label: 'Asset Catgories',
    optionType: 'subOption',
    url: '/assets-dashboard/asset-categories-list',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'Assets',
    label: 'Assets',
    optionType: 'subOption',
    url: '/assets-dashboard/assets-list',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
  {
    id: 'ServiceRequests',
    label: 'Service Requests',
    optionType: 'subOption',
    url: '/assets-dashboard/service-requests',
    requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
  },
];

export const INDIVIDUAL_ELEMENTS: { [componentName: string]: { id: string; requiredPermissions: requiredPermissionsType } } = {
  ExportTicketsButton: { id: 'ExportTicketsButton', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
  AssetManagementLink: { id: 'AssetManagementLink', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
  PendingAssetCategoriesLink: { id: 'PendingAssetCategoriesLink', requiredPermissions: APP_LEVEL_ROLES.IT_Ops_LEAD },
  RequestTicketTypeDropDown: { id: 'RequestTicketTypeDropDown', requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL },
  RequestTypeDropDown: { id: 'RequestTypeDropDown', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
};
export enum FEATURES {
  ASSET_MANAGEMENT = 'Asset Management',
}
export enum EMPLOYEE_IDS {
  SHYAM = '1111',
}
export const EXCULDE_APPROVER_IDS = [EMPLOYEE_IDS.SHYAM]; // Employee IDs to be excluded from approver list

export const DISABLED_FEATURES = [FEATURES.ASSET_MANAGEMENT];

// export const STATIC_API_ROUTES: apiRouteType[] = [
//   { id: 'downloadReport', url: '/api/download-report', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'assignTicket',
//     url: '/api/tickets/assign-ticket',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
//   },
//   {
//     id: 'updateApprovalStatus',
//     url: '/api/tickets/update-approval-status',
//     permissionType: 'roles',
//     requiredPermissions: APP_LEVEL_ROLES.LEAD,
//   },
//   {
//     id: 'updateStatus',
//     url: '/api/tickets/update-status',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL,
//   },
//   { id: 'assigned', url: '/api/tickets/assigned', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL },
//   { id: 'unassigned', url: '/api/tickets/unassigned', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL },
//   { id: 'allocated', url: '/api/tickets/allocated', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL },
//   { id: 'completed', url: '/api/tickets/completed', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.DEPARTMENT_LEVEL },
//   { id: 'teamApprovals', url: '/api/tickets/team/approve', permissionType: 'roles', requiredPermissions: APP_LEVEL_ROLES.LEAD },
//   { id: 'teamActive', url: '/api/tickets/team/active', permissionType: 'roles', requiredPermissions: APP_LEVEL_ROLES.LEAD },
//   { id: 'teamHistory', url: '/api/tickets/team/history', permissionType: 'roles', requiredPermissions: APP_LEVEL_ROLES.LEAD },

//   { id: 'allocateAsset', url: '/api/assets/allocate-asset', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'assetCategoryList',
//     url: '/api/assets/asset-categories-list',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'assetCategoryDetails',
//     url: '/api/assets/asset-category-details',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'assetDeallocate', url: '/api/assets/asset-deallocate', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetDetails', url: '/api/assets/asset-details', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'assetHistoryDetails',
//     url: '/api/assets/asset-history-details',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'assetServiceRequestDetails',
//     url: '/api/assets/asset-service-request-details',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'assetsDownloadReport',
//     url: '/api/assets/assets-download-report',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'assetsList', url: '/api/assets/assets-list', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetCategories', url: '/api/assets/category', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'categoryApprovalStatus',
//     url: '/api/assets/category-approval-status',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'categoryEditStatus',
//     url: '/api/assets/category-edit-status',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'createAsset', url: '/api/assets/create-asset', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'createAssetCategory',
//     url: '/api/assets/create-asset-category',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'createServiceRequest',
//     url: '/api/assets/create-service-request',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'deleteAsset', url: '/api/assets/delete-asset', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'deleteAssetCategory',
//     url: '/api/assets/delete-asset-category',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'editAsset', url: '/api/assets/edit-asset', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'editAssetCategory',
//     url: '/api/assets/edit-asset-category',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'editServiceRequest',
//     url: '/api/assets/edit-service-request',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'detailedEmployeeAssets',
//     url: '/api/assets/employee-assets',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'issuedBy', url: '/api/assets/issued-by', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'issuedTo', url: '/api/assets/issued-to', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetLocation', url: '/api/assets/location', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'manufacturer', url: '/api/assets/manufacturer', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetModel', url: '/api/assets/model', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetOs', url: '/api/assets/os', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'pendingAssetCategories',
//     url: '/api/assets/pending-asset-categories',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'assetProcessor', url: '/api/assets/processor', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetRAM', url: '/api/assets/ram', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetROM', url: '/api/assets/rom', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'serviceRequestRowDetails',
//     url: '/api/assets/service-request-row-details',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'assetServiceRequests',
//     url: '/api/assets/service-requests',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   {
//     id: 'assetsServiceRequestsDownloadReport',
//     url: '/api/assets/service-requests-download-report',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
//   { id: 'snaLeads', url: '/api/assets/IT Ops-leads', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetTagname', url: '/api/assets/tagname', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetVendor', url: '/api/assets/vendor', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
// ];

// export const DYNAMIC_API_ROUTES: apiRouteType[] = [
//   { id: 'assetHistory', url: '/api/assets/asset-history', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   { id: 'assetsList', url: '/api/assets/assets-list', permissionType: 'department', requiredPermissions: APP_LEVEL_ROLES.IT_Ops },
//   {
//     id: 'assetServiceRequests',
//     url: '/api/assets/service-requests',
//     permissionType: 'department',
//     requiredPermissions: APP_LEVEL_ROLES.IT_Ops,
//   },
// ];
