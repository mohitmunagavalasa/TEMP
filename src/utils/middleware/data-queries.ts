/* eslint-disable max-len */

//READ

export const GET_USER_PERMISSIONS_BY_SCREEN_AND_EMAILID = 'SELECT dbo.getDashboardCounts(:employeeId, :screen) as :screen';
export const GET_USER_DETAILS_BY_EMAILID = `
DECLARE @sql NVARCHAR(MAX);

IF OBJECT_ID(N'dbo.EMPLOYEE', N'U') IS NOT NULL
  SET @sql = N'SELECT TOP 1 * FROM [dbo].[EMPLOYEE] WHERE [EmailId] = @email';
ELSE
  SET @sql = N'SELECT NULL AS EmployeeId, NULL AS EmployeeNumber, NULL AS EmployeeName, NULL AS DisplayName, NULL AS Dept, NULL AS Department, NULL AS EmailId';

EXEC sp_executesql @sql, N'@email NVARCHAR(255)', @email = :email;
`;
export const GET_TICKETS_COUNT_DETAILS_BY_EMPLOYEEID = `SELECT dbo.getDashboardCounts(:employeeId, 'ACTIVE', :department, :reportees) as Active, dbo.getDashboardCounts(:employeeId,'HISTORY', :department, :reportees) as History,dbo.getDashboardCounts(:employeeId,'APPROVAL', :department, :reportees) as Approval,
  dbo.getDashboardCounts(:employeeId, 'ASSIGNED', :department, :reportees) as Assigned,dbo.getDashboardCounts(:employeeId,'UNASSIGNED', :department, :reportees) as Unassigned,dbo.getDashboardCounts(:employeeId,'ALLOCATED', :department, :reportees) as Allocated,dbo.getDashboardCounts(:employeeId,'COMPLETED', :department, :reportees) as Completed, dbo.getDashboardCounts(:employeeId,'CANCELLED', :department, :reportees) as Cancelled, dbo.getDashboardCounts(:employeeId,'ALL', :department, :reportees) as AllTickets,
  dbo.getDashboardCounts(:employeeId,'TEAMACTIVE', :department, :reportees)as TeamActive,dbo.getDashboardCounts(:employeeId,'TEAMHISTORY', :department, :reportees) as TeamHistory,dbo.getDashboardCounts(:employeeId,'TEAMAPPROVALS', :department, :reportees) as TeamApprovals`;
export const GET_DEPARTMENTS = 'SELECT MIN(CID) as id, [Department] as [name] FROM [dbo].[Categories] GROUP BY [Department] order by id';
export const GET_CATEGORIES_BY_DEPARTMENT =
  'SELECT MIN(CID) as id, [Category] as [name] FROM [dbo].[Categories] GROUP BY [Department], [Category] HAVING [Department] = :department order by name';
export const GET_SUBCATEGORIES_BY_CATEGORY =
  'SELECT MIN(CID) as id, [SubCategory] as [name], [Priority], [HelpText], [AutoApprove] FROM [dbo].[Categories] GROUP BY [Category], [SubCategory],[Department], [Priority], [HelpText], [AutoApprove] HAVING [Category] = :category and [Department] = :department order by name';
export const GET_TICKETS =
  'EXEC [dbo].[getTickets] @empid= :employeeId, @dept= :employeeDepartment, @status= :status, @SortColumn = :sortColumn, @SortOrder = :sortOrder, @StartIndex = :rowStart, @RowsPerPage = :noOfRows, @SearchString = :searchString';
export const GET_TEAM_TICKETS =
  'EXEC [dbo].[getTeamTickets] @empid= :employeeId, @dept= :employeeDepartment, @status= :status, @SortColumn = :sortColumn, @SortOrder = :sortOrder, @StartIndex = :rowStart, @RowsPerPage = :noOfRows, @SearchString = :searchString';

export const GET_EMPLOYEE_LEADS_BY_EMPLOYEEID = `EXEC [dbo].[getLeads] @employeeId= :employeeId`;
export const GET_EMPLOYEES_UNDER_LEAD_BY_EMPLOYEEID =
  'SELECT EmployeeId,EmployeeName FROM Employee WHERE LEAD = :employeeId OR EmployeeId = :employeeId';
export const GET_TICKET_DETAILS_BY_TICKETNO = `EXEC [dbo].[getTicketDetails] @TktNo= :ticketNo`;
export const GET_ATTACHMENTS_BY_TICKETNO = `EXEC [dbo].[getTicketAttachments] @TktNo= :ticketNo`;
export const GET_EMPLOYEE_SPECIFIC_PROJECTS = `SELECT p.projectId,projectname FROM Projects p join projectmapping pm ON p.ProjectId=pm.ProjectId WHERE pm.employeeid = :employeeId`;
export const GET_MAIL = `EXEC [dbo].[getMail] @Id= :id, @action= :action, @SnaLeadmail= :snaLeadEmail,@SnaLeadName= :snaLeadName,@prevEmpMail= :prevEmpEmail, @PrevEmpName= :prevEmpName`;
export const GET_REPORT = `EXEC dbo.exportReports @type= :type, @dept= :department, @startdate= :startDateToDb, @enddate= :endDateToDb`;
export const GET_DEPARTMENT = `select Dept from employee where EmailId = :email`;
export const GET_SEARCHED_TICKETS = `EXEC [dbo].[GlobalSearch] @SearchPage=:SearchPage, @SearchString= :SearchString, @StartIndex= :StartIndex , @RowsPerPage = :RowsPerPage`;

//CREATE
export const INSERT_TICKET = `INSERT INTO [dbo].[Tickets] ( EmployeeId, EmployeeName ,AssetID, Department ,Category ,SubCategory ,Description ,TicketType ,Priority ,Status ,ApprovalStatus ,ApprovedBy, ApprovedByEmpName ,AssignedTo ,Comments ,CreatedOn ,LastUpdatedOn, Location, Project,EmpMail,ApprovedByEmpMail,ApprovedOn, RaisedBy, RaisedByEmpName, RaisedByEmpMail)
Select :EmployeeId ,:EmployeeName ,:AssetId, :Department ,:Category ,:SubCategory ,:Description ,:TicketType ,:Priority , 'ToDo' , case when 1=(SELECT count(AutoApprove) from [dbo].[categories] where SubCategory = :SubCategory and AutoApprove=1) or (''=:ApproverId) then 'Approved' else 'Yet to Approve' end ,:ApproverId ,:ApproverName , '' ,'', getdate(), getdate(),:Location,:Project,:EmployeeEmail,:ApproverEmail, case when 1=(SELECT count(AutoApprove) from [dbo].[categories] where SubCategory = :SubCategory and AutoApprove=1) or (''=:ApproverId) then getdate() else NULL end,  :RaisedBy, :RaisedByEmpName, :RaisedByEmpMail
select tktno from dbo.tickets where TktNo = SCOPE_IDENTITY()`;
// UPDATE
export const UPDATE_TICKET = `EXEC [dbo].[updateTicket] @status= :status, @employeeid= :employeeid, @employeename= :employeename, @employeemail=:employeemail, @tktno= :ticketno, @approvalstatus= :approvalstatus, @comment= :comment, @delayreason= :delayreason, @selectedstatus= :selectedstatus, @selectedpriority = :selectedpriority`;
export enum TICKET_UPDATE_TYPE {
  'APPROVALSTATUS',
  'STATUS',
  'ASSIGN',
  'INACTIVE',
  'PRIORITY',
}

// export const GET_DEPARTMENT = `select Dept from employee where EmailId = :email`;

//Asset form

export const GET_CATEGORY = `select distinct category as label, category as value from dbo.assetCategories where upper(status)='APPROVED'`;
export const GET_MANUFACTURER_BY_CATEGORY = `select distinct manufacturer as label, manufacturer as value from dbo.assetCategories where category =:category and upper(status)='APPROVED'`;
export const GET_TAGNAME_BY_MANUFACTURER = `select distinct tagname from dbo.assetCategories where category = :category and manufacturer = :manufacturer and upper(status)='APPROVED'`;
export const GET_MODEL_BY_TAGNAME = `select distinct model as label, model as value from dbo.assetCategories where category = :category and manufacturer = :manufacturer and upper(status)='APPROVED'`;
export const GET_PROCESSOR = `select distinct processor as label,processor as value from dbo.processors`;
export const GET_OS = `select distinct os as label,os as value from dbo.os`;
export const GET_ROM = `select distinct memory as label, memory as value from dbo.rom`;
export const GET_RAM = `select distinct memory as label, memory as value from dbo.ram`;
export const INSERT_CATEGORY = `EXEC [dbo].[NewCategory] @category= :category,@manufacturer= :manufacturer,@tagName= :tagname,@model= :model,@Os= :os,@processor= :processor,@RamMemory= :ram,@RomMemory= :rom,@CreatedBY= :createdBy,@createdByName= :createdByName, @AutoApprove= :autoApprove, @Prefix= :prefix`;
export const GET_SNA_LEADS = `EXEC [dbo].[getFields] @type='sna lead'`;
export const GET_ISSUED_BY = `EXEC [dbo].[getFields] @type='issued by'`;
export const GET_ISSUED_TO = `EXEC [dbo].[getFields] @type='issued to'`;
export const GET_VENDOR = `EXEC [dbo].[getFields] @type='vendor'`;
export const INSERT_ASSET = `EXEC [dbo].[NewAsset] @categoryInp= :category,@manufacturerInp= :manufacturer,@modelInp= :model,
@tagInp= :tagname,@serviceTag= :service_tag,@assetCondition= :asset_condition,@unit= :unit,@owner= :owner,@assetCreatedBy= :asset_created_by, 
@assetIssuedBy= :issued_by, @assetIssuedOn= :issued_on, @assetIssuedTo= :issued_to_email, @dept= :issued_to_dept,
@locationId= :location, @processor= :processor,@ram= :ram,@rom= :rom,@os= :os,
@invoiceNumber= :invoice_number, @invoiceDate= :invoice_date, @warrantyStartDate= :warranty_start_date, @warrantyEndDate= :warranty_end_date,
@purposeOfAsset= :purpose_of_asset,@vendorId= :vendor,@MACAddress= :mac_address,@majorSoftwares= :major_softwares,
@Notes= :notes,@comments= :comments,@purchasedOn= :purchase_date,@AssetCreatedByEmpName= :employee_name,@assetIssuedByEmpName= :issued_by_name,@assetIssuedToEmpName= :issued_to_name,@AssetIssuedToEmpID= :issued_to_id,@OwnerName= :sna_lead_name`;

export const EDIT_ASSET = `EXEC [dbo].[EditAsset] @assetId= :assetId,@categoryInp= :category,@manufacturerInp= :manufacturer,@modelInp= :model,
@tagInp= :tagname,@serviceTag= :service_tag,@assetCondition= :asset_condition,@unit= :unit,@owner= :owner, 
@assetIssuedBy= :issued_by, @assetIssuedOn= :issued_on, @assetIssuedTo= :issued_to_email, @dept= :issued_to_dept,
@locationId= :location, @processor= :processor,@ram= :ram,@rom= :rom,@os= :os,
@invoiceNumber= :invoice_number, @invoiceDate= :invoice_date, @warrantyStartDate= :warranty_start_date, @warrantyEndDate= :warranty_end_date,
@purposeOfAsset= :purpose_of_asset,@vendorId= :vendor,@MACAddress= :mac_address,@majorSoftwares= :major_softwares,
@Notes= :notes,@comments= :comments,@action=null,@purchasedDate= :purchase_date,
@AssetIssuedToEmpName= :issued_to_name,@AssetIssuedToEmpID= :issued_to_id,@ActionByEmpName= :employee_name,@assetIssuedByEmpName= :issued_by_name,@OwnerName= :sna_lead_name`;
export const EDIT_ASSET_CATEGORY = `EXEC [dbo].[EditAssetCategory] @assetcategoryID= :categoryId,@category= :category,@manufacturer= :manufacturer,
@tagName= :tagname,@model= :model,@processor= :processor,@os= :os,@ram= :ram,@rom= :rom, @ActionBy= :actionBy, @ActionByName= :actionByName`;

export const ALLOCATE_ASSET = `EXEC [dbo].[EditAsset] @action='Allocate', @AssetId= :assetId,@assetIssuedBy= :issued_by,@assetIssuedByEmpName= :issued_by_name,
@assetIssuedTo= :issued_to_email,@assetIssuedToEmpName= :issued_to_name,@AssetIssuedToEmpID= :issued_to_id,@dept= :issued_to_dept,
@locationId= :location,@Notes= :notes,@Comments= :comments,@assetIssuedOn= :issued_on,@ActionByEmpName= :issued_by_name`;

export const DEALLOCATE_ASSET = `EXEC [dbo].[EditAsset] @assetId= :asset_id,@action="DEALLOCATE",@actionBy= :actionBy,@ActionByEmpName= :employeeName,@comments=:comment`;
export const GET_ASSET_CATEGORIES = `EXEC [dbo].[getAssetCategories] @type='Approved', @StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn `;
export const GET_ASSETS = `EXEC [dbo].[getAssetList] @type='list', @StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn `;
export const GET_ASSET_DETAILS = `EXEC [dbo].[getAssetList] @assetId= :assetId, @type= :type`;
export const GET_NEW_ASSET_ID = `EXEC [dbo].[getNewAssetId] @device=:category,@manufacturer= :manufacturer`;
export const GET_ASSETS_BY_ASSET_CATEGORY_ID = `exec getAssetList @categoryId=:categoryId, @StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const GET_ASSETS_BY_EMPLOYEE_ID = `EXEC [dbo].[getAssetList] @empEmail=:emp_email,@empId= :emp_id, @StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const GET_ASSET_HISTORY = `EXEC [dbo].[getAssetList] @type='History',@assetId= :assetId,@StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const CREATE_SERVICE_REQUEST = `EXEC [dbo].[NewServiceRequest] @AssetId=:AssetId,@HostName=:HostName,@EmployeeId=:EmployeeEmail,@ServiceTag=:ServiceTag,@warrantyStatus= :warrantyStatus, @Description=:Description,@createdon= :createdOn,@Createdby=:createdBy,@CreatedByEmpName= :createdBy_name, @resolvedOn= :resolvedOn, @resolutionBy= :resolvedBy, @comments= :comments,@EmployeeName= :EmployeeName,@empId= :EmployeeId `;
export const GET_CATEGORY_EDIT_STATUS = `EXEC [dbo].[getFields] @type='edit status', @assetcategoryID= :categoryId`;
export const GET_SERVICE_REQUEST_DETAILS = `EXEC [dbo].[getFields] @type='warranty details', @AssetId= :assetId`;
export const DELETE_ASSET = `EXEC [dbo].[EditAsset] @assetId= :assetId,@action='Delete',@actionBy=:actionBy,@ActionByEmpName= :employeeName,@comments=:comment`;
export const DELETE_ASSET_CATEGORY = `EXEC [dbo].[EditAssetCategory] @assetCategoryId= :categoryId,@Action='Delete',@actionBy=:actionBy,@ActionByName= :actionByName ,@comments=:comment`;
export const GET_CATEGORY_DETAILS = `EXEC [dbo].[getAssetCategories] @assetCategoryId= :assetCategoryId`;
export const GET_SERVICE_REQUESTS = `EXEC [dbo].[getServiceRequests] @StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const GET_SERVICE_REQUESTS_BY_ID = `EXEC [dbo].[getServiceRequests] @AssetId= :assetId,@StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const GET_PENDING_CATEGORIES = `EXEC [dbo].[getAssetCategories] @type='Pending',@StartIndex=:rowStart, @RowsPerPage=:noOfRows,  @SearchString=:searchString, @SortOrder=:sortOrder,  @SortColumn=:sortColumn`;
export const UPDATE_ASSET_CATEGORY_STATUS = `EXEC [dbo].[EditAssetCategory] @assetcategoryId= :categoryId, @Action=:pendingCategoryStatus,@actionBy= :actionBy,@actionByName= :actionByName ,@comments=:comment`;
export const GET_SERVICE_REQUEST_ROW_DETAILS = `EXEC [dbo].[getServiceRequests] @ServiceID=:serviceId`;
export const GET_ASSET_HISTORY_DETAILS = `EXEC [dbo].[getFields] @type='history', @historyId=:historyId`;
export const GET_ASSETS_REPORT = `EXEC dbo.exportAssets  @startdate= :startDateToDb, @enddate= :endDateToDb`;
export const GET_SERVICE_REQUESTS_REPORT = `EXEC dbo.exportServiceRequests  @startdate= :startDateToDb, @enddate= :endDateToDb`;
export const EDIT_SERVICE_REQUEST = `EXEC [dbo].[EditServiceRequest] @serviceId= :serviceId, @AssetId=:AssetId,@warrantyStatus= :warrantyStatus, @Description=:Description,@createdon= :createdOn,@Createdby=:createdBy,@CreatedByEmpName= :createdBy_name, @resolvedOn= :resolvedOn, @resolutionBy= :resolutionBy, @comments= :comments`;
export const EMPLOYEE_ASSETS = `EXEC [dbo].[getFields] @type='employee assets', @empId= :empId`;
