import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { useFetch } from 'usehooks-ts';
import { useRouter } from 'next/router';
import { v4 } from 'uuid';
import { useAuth } from 'react-oidc-context';
import { ApplicationContext } from '@utils/hooks';
import { NotificationContext } from '@utils/hooks/notification';
import Typeahead from '@components/typeahead';
import { Dropdown } from '@components/dropdown';
import { apiProvider } from '@utils/api-provider';
import { departmentConverter } from '@utils/converters/department-converter';
import { FileInput } from '@components/file-input';
import { fileReaderUtil } from '@utils/fileReaderUtil';
import { bytesToMB } from '@utils/fileHelpers';
import { InlineValidationMessage } from '@components/inline-validation-message';
import { EXCULDE_APPROVER_IDS, FEATURES, INDIVIDUAL_ELEMENTS } from '@utils/constants';
import { FeatureGateway } from '@components/featureGateway';
import { DEPARTMENT_CONVERETER_LEVEL } from '@utils/constants';

type ValidFilesData = {
  uuid: string;
  name: string;
  url: string;
  size: number;
};

import { EMPLOYEE_ROLES, REQUEST_TICKET_TYPES, REQUEST_TICKET_TYPE_ID } from '@utils/constants';
import withUserPermissions from '@components/withUserPermissions';

type TicketRequestType = {
  request_id: string;
  request_type: string;
};

type ApproverDataType = {
  EmployeeNumber: string;
  DisplayName: string;
  WorkEmail: string;
};

type DepartmentDataType = {
  id: string;
  name: string;
};

type ProjectDataType = {
  projectId: number;
  projectName: string;
};

type LocationDataType = {
  locationId: number;
  locationName: string;
};

type FormDetailsType = {
  department: string;
  category: string;
  subCategory: string;
  project: string;
  description: string;
  ticketType: string;
  priority: string;
  employeeAsset: string;
  approverName: string;
  approverId: string;
  approverEmail: string;
  location: string;
  files: ValidFilesData[];
  onBehalfOfEmployee: { employeeid: string; employeename: string; email: string } | Record<string, never>;
};
type allEmployeesData = {
  employeeNumber: string;
  displayName: string;
  employeeEmail: string;
  fullDisplayName: string;
};
type ErrorFieldKey =
  | 'department'
  | 'category'
  | 'subCategory'
  | 'project'
  | 'description'
  | 'ticketType'
  | 'priority'
  | 'employeeAsset'
  | 'approverName'
  | 'approverId'
  | 'approverEmail'
  | 'location'
  | 'files'
  | 'onBehalfOfEmployee';

type ErrorTypes = {
  status: boolean;
  fields: { [key in ErrorFieldKey]?: boolean } | null;
  message?: string | null;
  inlineValidationMessage?: { [key in ErrorFieldKey]?: string } | null;
  pageLevelValidationMessage?: string | null;
};

type CategoryDataType = {
  id: string;
  name: string;
};

const defaultOptions = ['Others', 'Misc'];
const ticketRequestData = [
  { request_id: REQUEST_TICKET_TYPE_ID.SELF, request_type: REQUEST_TICKET_TYPES.SELF },
  { request_id: REQUEST_TICKET_TYPE_ID.OTHERS, request_type: REQUEST_TICKET_TYPES.OTHERS },
];

function NewTicketForm() {
  const { appState, setAppState } = useContext(ApplicationContext);
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const router = useRouter();
  const { user } = useAuth();
  const accessToken = user?.access_token;

  // const [formTicketData,setFormTicketData]=useState();
  const [departmentData, setDepartmentData] = useState<DepartmentDataType[]>([]);
  const [allDepartmentsData, setallDepartmentsData] = useState<DepartmentDataType[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryDataType[]>([]);
  const [subCategoryData, setSubCategoryData] = useState<CategoryDataType[]>([]);
  const [projectData, setProjectData] = useState<ProjectDataType[]>([]);
  const [approversData, setApproversData] = useState<ApproverDataType[]>([]);
  const [employeeAssets, setEmployeeAssets] = useState([]);
  const [locationData, setLocationData] = useState<LocationDataType[]>([]);
  const [allEmps, setAllEmps] = useState<allEmployeesData[]>([]);
  const [requestTypeId, setRequestTypeId] = useState<REQUEST_TICKET_TYPE_ID>(REQUEST_TICKET_TYPE_ID.SELF);
  const [formDetails, setFormDetails] = useState<FormDetailsType>({
    department: '',
    category: '',
    subCategory: '',
    project: '',
    description: '',
    ticketType: '',
    priority: '',
    employeeAsset: '',
    approverName: '',
    approverId: '',
    approverEmail: '',
    location: '',
    files: [],
    onBehalfOfEmployee: {},
  });

  const [error, setError] = useState<ErrorTypes>({
    status: false,
    fields: null,
    message: null,
    inlineValidationMessage: null,
    pageLevelValidationMessage: null,
  });
  const [helpText, setHelpText] = useState('');
  const [autoApprove, setAutoApprove] = useState(false);
  const priorityData = useMemo(
    () => [
      { priority: 'High', value: 1 },
      { priority: 'Medium', value: 2 },
      { priority: 'Low', value: 3 },
    ],
    [],
  );

  const departmentNameList = useMemo(() => departmentData.map(({ name }) => name as string), [departmentData]);
  const employeeDepartment = departmentConverter(appState.department, DEPARTMENT_CONVERETER_LEVEL.API);
  const employeeDepartmentData = departmentData.filter((dept) => dept.name === employeeDepartment);

  const isItOpsEmployee = appState.department === EMPLOYEE_ROLES.IT_Ops;

  const { employeeid = '', employeename = '' } = formDetails.onBehalfOfEmployee;
  const formatted = `${employeeid} - ${employeename}`.trim();
  const onBehalfOfEmployee = formatted === '-' ? '' : formatted;

  // Based on the department of the current user,
  // we either show all ticket types or only the Request & Incident Management.
  const ticketTypeData = useMemo(() => {
    const commonTicketTypes = [
      { type: 'Request Management', value: 'Request Management' },
      { type: 'Incident Management', value: 'Incident Management' },
    ];

    if (!departmentNameList.includes(appState.department)) {
      return commonTicketTypes;
    }

    const ticketTypes = [
      ...commonTicketTypes,
      { type: 'Change Management', value: 'Change Management' },
      { type: 'Problem Management', value: 'Problem Management' },
    ];

    return ticketTypes;
  }, [departmentNameList, appState.department]);

  const mapByFullDisplayName = useMemo(() => {
    return new Map(allEmps.map((emp) => [emp.fullDisplayName, emp]));
  }, [allEmps]);

  function onDepartmentChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, department: selectedOption.name, category: '', subCategory: '', priority: '', project: '' }); //setting the department id
  }

  function onCategoryChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, category: selectedOption.name, subCategory: '', priority: '' }); //setting the department id
  }

  // function onChange (e: any) => setFormDetails({ ...formDetails, [e.target.name]: e.target.value });

  function onSubCategoryChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, subCategory: selectedOption.name, priority: selectedOption.Priority }); //setting the SubCategory and priority
    setHelpText(selectedOption.HelpText);
    setAutoApprove(selectedOption.AutoApprove);
  }

  function onProjectChange(projectName: any) {
    setFormDetails({ ...formDetails, project: projectName });
  }

  function onLocationChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, location: selectedOption.locationName });
  }

  function onEmployeeAssetChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, employeeAsset: selectedOption.asset_id });
  }

  function onDescriptionChange(e: any) {
    setFormDetails({ ...formDetails, description: e.target.value.trimStart() });
  }

  function onTicketTypeChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, ticketType: selectedOption.value });
  }

  function onPriorityChange(selectedOption: { [key: string]: any }) {
    setFormDetails({ ...formDetails, priority: selectedOption.value });
  }

  function onApproverChange(selectedOption: { [key: string]: any }) {
    setFormDetails({
      ...formDetails,
      approverId: selectedOption.EmployeeNumber,
      approverName: selectedOption.DisplayName,
      approverEmail: selectedOption.WorkEmail,
    });
  }

  const validateFiles = (uploadedFiles?: File[]) => {
    const prevFilesCount = formDetails.files?.length;
    const previousUploadedFileSize = formDetails.files?.reduce((total, item) => total + item?.size, 0);
    const maxFiles = 5,
      maxFileSize = 1,
      maxFileSizeMB = '1MB',
      supportedFileTypes = ['image/jpg', 'image/jpeg', 'image/png'];

    const ERROR_MESSAGES = {
      requiredFields: 'Please fill all the required fields',
      maxFiles: `Only ${maxFiles} files are allowed.`,
      fileTypesNSize: `Only upload JPG, PNG, JPEG files up to ${maxFileSizeMB} each`,
    };

    const validateFileSize = (file: File) => {
      const totalFileSize = previousUploadedFileSize + file?.size;
      return bytesToMB(totalFileSize, 4) > maxFileSize;
    };

    const validateFileType = (file: File) => {
      return !supportedFileTypes.includes(file.type);
    };

    if (uploadedFiles && uploadedFiles?.length + prevFilesCount > maxFiles) {
      setError((prev) => ({
        ...prev,
        status: true,
        fields: { files: true, ...error.fields },
        inlineValidationMessage: {
          ...prev.inlineValidationMessage,
          files: ERROR_MESSAGES.maxFiles,
        },
      }));
      return false;
    } else if (uploadedFiles?.find((file) => validateFileSize(file) || validateFileType(file))) {
      setError((prev) => ({
        ...prev,
        status: true,
        fields: { files: true, ...error.fields },
        inlineValidationMessage: {
          ...prev.inlineValidationMessage,
          files: ERROR_MESSAGES.fileTypesNSize,
        },
      }));
      return false;
    } else {
      if (error.fields?.files) {
        const { files, ...otherErrorFields } = error.fields;
        setError((prev) => ({
          ...prev,
          status: Object.keys(otherErrorFields).length > 0,
          fields: otherErrorFields,
          pageLevelValidationMessage: otherErrorFields ? ERROR_MESSAGES.requiredFields : null,
        }));
      }
      return true;
    }
  };

  const onFileDelete = (fileUuid: string) => {
    const updatedFiles = formDetails?.files?.filter((file, index) => file.uuid !== fileUuid);
    setFormDetails({ ...formDetails, files: updatedFiles });
    validateFiles();
  };

  const onFilesInput = (filesSelected: FileList) => {
    const uploadedFiles = Object.values(filesSelected);
    const validatedFiles: ValidFilesData[] = [];
    //filecount validation
    if (!validateFiles(uploadedFiles)) {
      return;
    }

    uploadedFiles.forEach((file) => {
      //pdf files upload is on hold
      fileReaderUtil(
        file,
        (result) => {
          validatedFiles.push({ uuid: v4(), name: file.name, url: result, size: file.size });
          setFormDetails({ ...formDetails, files: validatedFiles.concat(formDetails.files) });
        },
        () => {
          setError((prev) => ({
            ...prev,
            status: true,
            fields: { files: true, ...prev.fields },
            inlineValidationMessage: {
              ...prev.inlineValidationMessage,
              files: `Error occured in uploading ${file.name} ! please try again`,
            },
          }));
        },
      );
    });
  };

  function validate() {
    const {
      department,
      category,
      subCategory,
      project,
      description,
      ticketType,
      priority,
      approverName,
      approverId,
      location,
      onBehalfOfEmployee,
    } = formDetails;
    const errorObj: { [key: string]: boolean } = {};
    let hasError = false;
    if (departmentData.length > 0 && department == '') {
      errorObj['department'] = true;
      hasError = true;
    }
    if (categoryData.length > 0 && category == '') {
      errorObj['category'] = true;
      hasError = true;
    }
    if (subCategoryData.length > 0 && subCategory == '') {
      errorObj['subCategory'] = true;
      hasError = true;
    }
    if (projectData.length > 0 && department == EMPLOYEE_ROLES.IT_Ops && project == '') {
      errorObj['project'] = true;
      hasError = true;
    }
    if (description == '') {
      errorObj['description'] = true;
      hasError = true;
    }
    if (isItOpsEmployee && ticketType == '') {
      errorObj['ticketType'] = true;
      hasError = true;
    }
    if (priority == '') {
      errorObj['priority'] = true;
      hasError = true;
    }
    if (approversData.length > 0 && approverName == '') {
      errorObj['approverName'] = true;
      hasError = true;
    }
    if (locationData.length > 0 && location == '') {
      errorObj['location'] = true;
      hasError = true;
    }
    if (requestTypeId === REQUEST_TICKET_TYPE_ID.OTHERS && Object.keys(onBehalfOfEmployee).length === 0) {
      errorObj['onBehalfOfEmployee'] = true;
      hasError = true;
    }

    hasError
      ? setError({ status: true, fields: errorObj, pageLevelValidationMessage: 'Please fill all required fields' })
      : setError({ status: false, fields: null, message: null });
    return !hasError;
  }

  function onSubmit(e: any) {
    e.preventDefault();

    if (validate()) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });

      const basicDetails = encodeURIComponent(
        JSON.stringify({
          employeeid: String(appState.employeeId ?? ''),
          employeename: String(appState.userDisplayName || appState.username || ''),
          email: String(appState.email || ''),
        }),
      );

      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/tickets/create-ticket?basicDetails=${basicDetails}`, {
        method: 'POST',
        body: JSON.stringify({ ...formDetails, autoApprove }),
      })
        .then((response) => {
          if (!response.ok) {
            // create error object and reject if not a 2xx response code
            const err = new Error('HTTP status code: ' + response.status);
            throw err;
          }
          return response.json();
        })
        .then((data) => {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'success',
              msg: 'Ticket created successfully',
            },
          });
          router.push('/dashboard');
        })
        .catch((error) => {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'Ticket not created',
            },
          });
          setError({ status: false, fields: null, message: null });
          console.log(error);
        })
        .finally(() => {
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
          // setFormDetails({ ...formDetails, department: '', category: '', subCategory: '', project: '', description: '', priority: '', location: '' });
        });
    }
  }

  function onCancel() {
    router.push('/dashboard');
  }

  useEffect(() => {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });

    Promise.all([
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/departments`).then((response) => {
        if (!response.ok) throw new Error('HTTP status code: ' + response.status);
        return response.json();
      }),
      apiProvider.getReportingToEmployees(appState.employeeId, accessToken),
      apiProvider.getLocations(accessToken),
      fetch(process.env.NEXT_PUBLIC_BUZZ_API_BASE_URL + '/BuzzData/GetAllProjects', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: [
            {
              fieldName: 'projectStatus',
              condition: 'IN',
              values: ['Active'],
            },
          ],
        }),
      })
        .then((response) => {
          if (!response.ok) throw new Error('HTTP status code: ' + response.status);
          return response.json();
        })
        .then((responseJson) => {
          const modifiedData = responseJson?.data?.projects?.map(
            (eachProject: { projectId: number; projectName: string; accountName: string } & { [key: string]: any }) => {
              return {
                projectId: eachProject.projectId,
                projectName: eachProject.projectName + ' - ' + eachProject.accountName,
              };
            },
          );
          modifiedData.push({ projectId: 0, projectName: 'Others' });
          return modifiedData;
        }),
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/employee-assets`).then((response) => {
        if (!response.ok) throw new Error('HTTP status code: ' + response.status);
        return response.json();
      }),
    ])
      .then(([departments, leads, locations, projects, assets]) => {
        const approvers = filterLeadsExcludeByEmpId(leads);
        setDepartmentData(departments);
        setallDepartmentsData(departments);
        setApproversData(approvers);
        setLocationData(locations);
        setProjectData(projects);
        setEmployeeAssets(assets);
      })
      .catch((error) => {
        setDepartmentData([]);
        setallDepartmentsData([]);
        setApproversData([]);
        setLocationData([]);
        setProjectData([]);
        setEmployeeAssets([]);
        console.log('Error:', error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }, []);

  useEffect(() => {
    if (formDetails.department) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/categories`, {
        method: 'POST',
        body: JSON.stringify({ selectedDepartment: formDetails.department }),
      })
        .then((response) => {
          if (!response.ok) {
            // create error object and reject if not a 2xx response code
            const err = new Error('HTTP status code: ' + response.status);
            // err.response = response;
            // err.status = response.status;
            throw err;
          }
          return response.json();
        })
        .then((data) => {
          // if data is [] then the select element should be disabled. feature working
          if (data.length > 0) {
            data = [
              ...data.filter((x: CategoryDataType) => !defaultOptions.includes(x.name)),
              ...data.filter((x: CategoryDataType) => defaultOptions.includes(x.name)),
            ];
            setCategoryData(data);
            // categoryref.current.disabled = false;
          }
          // If there's only a single option it will be selected by default
          if (data.length === 1) {
            onCategoryChange(data[0]);
          }
        })
        .catch((error) => {
          setCategoryData([]);
          console.error('Error:', error);
        })
        .finally(() => {
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
        });
    }
  }, [formDetails.department]);

  useEffect(() => {
    if (formDetails.category) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/sub-categories`, {
        method: 'POST',
        body: JSON.stringify({ category: formDetails.category, department: formDetails.department }),
      })
        .then((response) => {
          if (!response.ok) {
            // create error object and reject if not a 2xx response code
            const err = new Error('HTTP status code: ' + response.status);
            // err.response = response;
            // err.status = response.status;
            throw err;
          }
          return response.json();
        })
        .then((data) => {
          // if data is [] then the select element should be disabled. feature working
          if (data.length > 0) {
            data = [
              ...data.filter((x: CategoryDataType) => !defaultOptions.includes(x.name)),
              ...data.filter((x: CategoryDataType) => defaultOptions.includes(x.name)),
            ];
            setSubCategoryData(data);
          }
        })
        .catch((error) => {
          setSubCategoryData([]);
          console.error('Error:', error);
        })
        .finally(() => {
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
        });
    }
  }, [formDetails.category]);

  useEffect(() => {
    if (!error.status) {
      return;
    }
    if (error.fields?.files) {
      validateFiles();
    } else {
      validate();
    }
  }, [formDetails]);

  const acceptedFiles = ['image/jpg', 'image/jpeg', 'image/png', 'application/pdf'],
    errorMessages = ['only .jpeg, .jpg, .png are accepted', 'max File size upto 1MB'];

  async function clearOnBehalfEmployee() {
    setFormDetails({
      ...formDetails,
      onBehalfOfEmployee: {},
    });
    const employeeApprovers = await apiProvider.getReportingToEmployees(appState.employeeId, accessToken);
    const employeeApproversFiltered = filterLeadsExcludeByEmpId(employeeApprovers);
    setApproversData(employeeApproversFiltered);
  }

  async function onBehalfOfEmployeeChange(selectedOption: string) {
    if (selectedOption === '') {
      clearOnBehalfEmployee();
      return;
    }
    const employeeDetails: allEmployeesData | undefined = mapByFullDisplayName.get(selectedOption);

    if (!employeeDetails) {
      return;
    }
    const updatedApproversData = await apiProvider.getReportingToEmployees(employeeDetails?.employeeNumber, accessToken);
    if (updatedApproversData?.length > 0) {
      const approvers = filterLeadsExcludeByEmpId(updatedApproversData);
      setApproversData(approvers);
    }
    setFormDetails({
      ...formDetails,
      onBehalfOfEmployee: {
        employeeid: employeeDetails?.employeeNumber,
        employeename: employeeDetails?.displayName,
        email: employeeDetails?.employeeEmail,
      },
    });
  }

  function filterLeadsExcludeByEmpId(approverData: ApproverDataType[], empIds: string[] = EXCULDE_APPROVER_IDS) {
    return approverData.filter((lead: { EmployeeNumber: string }) => !empIds.includes(lead.EmployeeNumber));
  }

  async function onRequestTypeChange(selectedOption: { [key: string]: any }) {
    if (selectedOption.request_id === REQUEST_TICKET_TYPE_ID.SELF) {
      clearOnBehalfEmployee();
      setRequestTypeId(REQUEST_TICKET_TYPE_ID.SELF);
      setDepartmentData(allDepartmentsData);
    } else if (selectedOption.request_id === REQUEST_TICKET_TYPE_ID.OTHERS) {
      const allEmps = await apiProvider.getAllEmployees(accessToken);
      const allEmpsFiltered = allEmps.filter((emp: allEmployeesData) => emp.employeeNumber !== appState.employeeId);
      setAllEmps(allEmpsFiltered);
      setRequestTypeId(REQUEST_TICKET_TYPE_ID.OTHERS);
      setDepartmentData(employeeDepartmentData);
    }
  }

  function OnBehalfOfEmployeeComponent() {
    return (
      <Typeahead
        name={'OnBehalf'}
        hoverText="On Behalf Of"
        className={`w-xs h-11 md:col-span-1 p-2 bg-transparent border hover:border-slate-400 ${
          error.status && error.fields?.onBehalfOfEmployee ? 'border-red-500' : 'border-gray-300'
        } disabled:border-gray-300 dark:disabled:border-gray-400 rounded shadow disabled:bg-neutral-50 dark:disabled:bg-gray-500`}
        data={allEmps}
        searchWithKey={'fullDisplayName'}
        displayValueWithKey={'fullDisplayName'}
        placeholder={'Search Employee'}
        value={onBehalfOfEmployee}
        disabled={!isRequestTicketForOthers}
        required
        onSelectOption={onBehalfOfEmployeeChange}
      />
    );
  }

  const RequestTicketTypeDropDown = () => {
    return (
      <React.Fragment>
        <Dropdown<TicketRequestType>
          name="requestFor"
          hoverText="Request For"
          className={`h-11 md:col-span-1 bg-transparent border border-gray-300 hover:border-slate-400 rounded shadow dark:text-white dark:bg-slate-800`}
          data={ticketRequestData}
          optionLabelKey={'request_type'}
          optionValueKey={'request_id'}
          placeholder="Select Request For"
          value={requestTypeId}
          onSelectOptionChange={onRequestTypeChange}
        />
        <OnBehalfOfEmployeeComponent />
      </React.Fragment>
    );
  };

  const RequestTypeDropDown = () => {
    return (
      <Dropdown
        name="ticketType"
        hoverText="Ticket Type"
        className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
          error.status && error.fields?.ticketType ? 'border-red-500' : 'border-gray-300'
        } rounded shadow dark:text-white dark:bg-slate-800`}
        placeholder="Select Ticket Type"
        data={ticketTypeData}
        optionLabelKey={'type'}
        optionValueKey={'value'}
        value={formDetails.ticketType}
        onSelectOptionChange={onTicketTypeChange}
      />
    );
  };

  function renderTicketRequestType() {
    const RequestTicketType = withUserPermissions(RequestTicketTypeDropDown, false, INDIVIDUAL_ELEMENTS.RequestTicketTypeDropDown);
    return <RequestTicketType />;
  }

  function renderTicketType() {
    const RequestType = withUserPermissions(RequestTypeDropDown, false, INDIVIDUAL_ELEMENTS.RequestTypeDropDown);
    return <RequestType />;
  }

  const isRequestTicketForOthers = requestTypeId === REQUEST_TICKET_TYPE_ID.OTHERS;

  return (
    <div className={`flex-1 container my-8 max-w-screen-lg mx-auto p-5`}>
      {/* <h1 className="text-4xl my-12 text-center font-semibold">New Ticket</h1> */}
      <form>
        <div className={'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'}>
          <div className="col-span-full grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-8">
            {renderTicketType()}
            {renderTicketRequestType()}
          </div>
          <div className="col-span-full md:col-span-4  grid md:grid-cols-3 gap-8">
            <Dropdown
              name="department"
              hoverText="Department"
              className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                error.status && error.fields?.department ? 'border-red-500' : 'border-gray-300'
              } rounded shadow dark:text-white dark:bg-slate-800`}
              data={departmentData}
              optionLabelKey={'name'}
              optionValueKey={'name'}
              placeholder="Select Department"
              value={formDetails.department}
              onSelectOptionChange={onDepartmentChange}
              labelConverter={departmentConverter}
            />
            <Dropdown
              name="category"
              hoverText="Category"
              className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                error.status && error.fields?.category ? 'border-red-500' : 'border-gray-300'
              } rounded shadow dark:text-white dark:bg-slate-800`}
              data={categoryData}
              optionLabelKey={'name'}
              optionValueKey={'name'}
              placeholder="Select Category"
              value={formDetails.category}
              onSelectOptionChange={onCategoryChange}
              disabled={formDetails.department ? false : true}
            />
            <div className="relative">
              <Dropdown
                name="subcategory"
                hoverText="Sub Category"
                className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                  error.status && error.fields?.subCategory ? 'border-red-500' : 'border-gray-300'
                } rounded shadow dark:text-white dark:bg-slate-800`}
                data={subCategoryData}
                optionLabelKey={'name'}
                optionValueKey={'name'}
                placeholder="Select Sub Category"
                value={formDetails.subCategory}
                onSelectOptionChange={onSubCategoryChange}
                disabled={formDetails.category ? false : true}
              />
              {formDetails?.subCategory && (
                <div className="absolute pt-[4px] top-100 left-0 w-full">
                  <p className="leading-none text-[10px]">{helpText}</p>
                </div>
              )}
            </div>

            <Dropdown
              name="Priority"
              hoverText="Priority"
              className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                error.status && error.fields?.priority ? 'border-red-500' : 'border-gray-300'
              } rounded shadow dark:text-white dark:bg-slate-800`}
              data={priorityData}
              optionLabelKey={'priority'}
              optionValueKey={'value'}
              placeholder="Select Priority"
              value={formDetails.priority}
              onSelectOptionChange={onPriorityChange}
            />

            <Typeahead
              name={'typeahead'}
              hoverText="Project that you are working in"
              className={`h-11 md:col-span-1 p-2 bg-transparent border hover:border-slate-400 ${
                error.status && error.fields?.project ? 'border-red-500' : 'border-gray-300'
              } disabled:border-gray-300 dark:disabled:border-gray-400 rounded shadow disabled:bg-neutral-50 dark:disabled:bg-gray-500`}
              data={projectData}
              searchWithKey={'projectName'}
              displayValueWithKey={'projectName'}
              placeholder={'Search Project'}
              value={formDetails.project}
              onSelectOption={onProjectChange}
              disabled={formDetails.department === EMPLOYEE_ROLES.IT_Ops && formDetails.category !== 'Change Management' ? false : true}
            />

            <Dropdown
              name="location"
              hoverText="Location"
              className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                error.status && error.fields?.location ? 'border-red-500' : 'border-gray-300'
              } rounded shadow dark:text-white dark:bg-slate-800`}
              data={locationData}
              optionLabelKey={'locationName'}
              optionValueKey={'locationName'}
              placeholder="Select Location"
              value={formDetails.location}
              onSelectOptionChange={onLocationChange}
              disabled={locationData.length === 0 ? true : false}
            />
          </div>

          <textarea
            name="Description"
            title="Description of Ticket"
            rows={4}
            maxLength={500}
            required
            placeholder="Enter Ticket Description (Maximum 500 characters)"
            className={`md:col-span-4 p-2 inline-block resize-none bg-transparent border hover:border-slate-400 ${
              error.status && error.fields?.description ? 'border-red-500' : 'border-gray-300'
            } rounded shadow dark:text-white dark:bg-slate-800`}
            value={formDetails.description}
            onChange={onDescriptionChange}
            onBlur={(e: any) => {
              setFormDetails({ ...formDetails, description: e.target.value.trimEnd() });
            }}
          ></textarea>

          <div className="col-span-full md:col-span-4">
            <div className="col-span-full grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-8">
              <div className="relative row-span-2">
                {error.fields?.files && error.inlineValidationMessage?.files && (
                  <InlineValidationMessage
                    styles={'absolute top-0 -translate-y-full text-red-500 text-[10px]'}
                    message={error.inlineValidationMessage?.files}
                  />
                )}
                <FileInput
                  key={'file upload'}
                  name={'Choose Files'}
                  value={formDetails.files}
                  accept={acceptedFiles}
                  message={errorMessages}
                  isMultiple={true}
                  className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                    error.fields?.files ? '!border-red-500' : 'border-gray-300'
                  } rounded shadow dark:text-white dark:bg-slate-800`}
                  onFileInput={onFilesInput}
                  onFileDelete={onFileDelete}
                />
                <div className="absolute pt-[4px] left-0 w-full">
                  <p className="leading-[1.5] text-[10px]">only .jpeg, .jpg, .png are accepted, max File size upto 1MB</p>
                </div>
              </div>
              <FeatureGateway featureKey={FEATURES.ASSET_MANAGEMENT}>
                <Dropdown
                  name="employeeAsset"
                  hoverText="Employee Asset"
                  className={`h-11 md:col-span-1 bg-transparent border border-gray-300 hover:border-slate-400 rounded shadow dark:text-white dark:bg-slate-800`}
                  data={employeeAssets}
                  optionLabelKey={'category_asset_id_combination'}
                  optionValueKey={'asset_id'}
                  placeholder="Select Asset"
                  value={formDetails.employeeAsset}
                  onSelectOptionChange={onEmployeeAssetChange}
                  disabled={employeeAssets.length === 0 ? true : false}
                />
              </FeatureGateway>
              <Dropdown
                name="approver"
                hoverText="Approver"
                className={`h-11 md:col-span-1 bg-transparent border hover:border-slate-400 ${
                  error.status && error.fields?.approverName ? 'border-red-500' : 'border-gray-300'
                } rounded shadow dark:text-white dark:bg-slate-800`}
                data={approversData}
                optionLabelKey={'DisplayName'}
                optionValueKey={'EmployeeNumber'}
                placeholder="Select Approver"
                value={formDetails.approverId}
                onSelectOptionChange={onApproverChange}
                disabled={approversData.length === 0 ? true : false}
              />
            </div>
          </div>

          <div className="col-span-full md:col-start-3 md:col-span-2 grid md:grid-cols-2 gap-8 grid-flow-row">
            <input
              type="button"
              onClick={onCancel}
              className="h-11 md:col-span-1 rounded shadow dark:bg-slate-600 dark:text-white bg-gray-100 text-slate-700 border border-gray-300 cursor-pointer"
              value="Cancel"
            />
            <input
              type="submit"
              className="h-11 md:col-span-1 rounded shadow bg-orgBlue border border-orgBlue text-white cursor-pointer"
              onClick={onSubmit}
            />
          </div>
          {error.status && (
            <div className="col-span-full md:col-span-4">
              <div className="flex justify-center items-center">
                <span className="text-red-500">{error.pageLevelValidationMessage}</span>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

export default NewTicketForm;
