import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import * as exceljs from 'exceljs';
import { GET_REPORT } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { departmentConverter } from '@utils/converters/department-converter';

const downLoadReport = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  if (!APP_LEVEL_ROLES.IT_Ops.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  try {
    if (req.method === 'POST') {
      const { startDate, endDate } = req.body;
      const startDateToDb = new Date(startDate).toLocaleDateString('en-us').slice(0, 10);
      const endDateToDb = new Date(endDate).toLocaleDateString('en-us').slice(0, 10);
      //fetching data to generate report
      const data = await DataService.executeQuery(GET_REPORT, {
        department: (department as string).toLowerCase(),
        type: 'global',
        startDateToDb,
        endDateToDb,
      });
      let workSheetColumnNames: { header: string; key: string }[] = [];
      if (data[0]) {
        const columnNamesFromDb = Object.keys(data[0]);
        //worksheet column names from db if we have atleast one ticket in history
        columnNamesFromDb.forEach((columnName) => {
          workSheetColumnNames.push({
            header: columnName,
            key: columnName,
          });
        });
      } else {
        //worksheet colums if no tickets found in given dates
        workSheetColumnNames = [
          { header: 'SL NO', key: 'slno' },
          { header: 'Ticket No', key: 'ticketno' },
          { header: 'Department', key: 'department' },
          { header: 'Ticket Type', key: 'tickettype' },
          { header: 'Date', key: 'date' },
          { header: 'User', key: 'User' },
          { header: 'Host Name', key: 'hostname' },
          { header: 'Issue Description', key: 'issuedescription' },
          { header: 'Approved By', key: 'approvedby' },
          { header: 'Approved On', key: 'approvedon' },
          { header: 'Resolution', key: 'resolution' },
          { header: 'Resolved By', key: 'resolvedby' },
          { header: 'Resolved On', key: 'resolution' },
          { header: 'Status', key: 'status' },
          { header: 'Time Difference Between Approved On and Resolved On', key: 'tdbaoro' },
          { header: 'Reason For Delay', key: 'reasonfordelay' },
        ];
      }
      const startDateforFile = new Date(startDate);
      const startDateforFileName = `${startDateforFile.getDate()}${startDateforFile.toLocaleString('default', {
        month: 'short',
      })}${startDateforFile.getFullYear().toString().slice(2)}`;
      const endDateforFile = new Date(endDate);
      const endDateforFileName = `${endDateforFile.getDate()}${endDateforFile.toLocaleString('default', {
        month: 'short',
      })}${endDateforFile.getFullYear().toString().slice(2)}`;

      const filename = `${
        process.env.NEXT_PUBLIC_ORG_NAME ? process.env.NEXT_PUBLIC_ORG_NAME + '-' : ''
      }ISMS-F-IT-BDL Service_Request_Report-${startDateforFileName}-${endDateforFileName}`;
      //creating new work book and adding new work sheet
      const workbook = new exceljs.Workbook();
      const worksheet = workbook.addWorksheet(`${filename}`);
      //main heading styles
      const mainHeading = [
        process.env.NEXT_PUBLIC_ORG_NAME,
        '',
        '',
        '',
        'Service Requests',
        '',
        '',
        '',
        '',
        '',
        `${process.env.NEXT_PUBLIC_ORG_NAME ? process.env.NEXT_PUBLIC_ORG_NAME + '-' : ''}ISMS-F-IT-BDL | V1.0`,
      ];
      worksheet.addRow(mainHeading);
      const mainHeadingRow = worksheet.getRow(1);
      mainHeadingRow.font = { bold: true, size: 16 };
      mainHeadingRow.alignment = { horizontal: 'center', vertical: 'middle' };
      worksheet.mergeCells('A1', 'C3');
      worksheet.mergeCells('D1', 'D3');
      worksheet.mergeCells('E1', 'J3');
      worksheet.mergeCells('K1', 'O3');

      //column names styling
      const headerRow = worksheet.addRow(workSheetColumnNames.map((column) => column.header));
      headerRow.font = { bold: true, size: 13 };
      headerRow.alignment = { horizontal: 'left' };

      //storing our data to worksheet
      data.forEach((item: any) => {
        item['Department'] = departmentConverter(item['Department']);
        const newRow = Object.values(item);
        const todoOrInActive = newRow.findIndex((element) => element === 'ToDo' || element === 'inactive');
        const addedRow = worksheet.addRow(newRow);
        addedRow.alignment = { horizontal: 'left' };
        if (todoOrInActive != -1) {
          addedRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'bfbfbf' } };
        }
      });

      //Auto fitting column widths
      worksheet.columns.forEach((column: any) => {
        let maxLength = 0;
        column.eachCell((cell: any, index: number) => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (index > 3 && columnLength > maxLength) {
            maxLength = columnLength;
          }
        });
        if (maxLength > 100) column.width = 100;
        else column.width = maxLength + 6;
      });

      // Send the buffer array to the frontend for downloading
      workbook.xlsx.writeBuffer().then((buffer: any) => {
        res.setHeader('Content-Length', buffer.byteLength);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`);
        res.statusCode = 200;
        res.send(buffer);
      });
    } else {
      res.status(500).send({ message: 'report generation failed' });
      res.end();
    }
  } catch (error) {
    console.log(error);
    res.status(500).send({ message: 'report generation failed' });
    res.end();
  }
};

export default downLoadReport;
