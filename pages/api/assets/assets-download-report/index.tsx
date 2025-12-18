import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ASSETS_REPORT } from '@utils/middleware/data-queries';
import * as exceljs from 'exceljs';
import { APP_LEVEL_ROLES } from '@utils/constants';

const AssetsDownloadReport = async (req: NextApiRequest, res: NextApiResponse) => {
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
      const data = await DataService.executeQuery(GET_ASSETS_REPORT, { startDateToDb, endDateToDb });

      const startDateforFile = new Date(startDate);
      const startDateforFileName = `${startDateforFile.getDate()}${startDateforFile.toLocaleString('default', {
        month: 'short',
      })}${startDateforFile.getFullYear().toString().slice(2)}`;
      const endDateforFile = new Date(endDate);
      const endDateforFileName = `${endDateforFile.getDate()}${endDateforFile.toLocaleString('default', {
        month: 'short',
      })}${endDateforFile.getFullYear().toString().slice(2)}`;

      const filename = `${
        process.env.NEXT_PUBLIC_ORG_NAME ? process.env.NEXT_PUBLIC_ORG_NAME : ''
      } Inventory of Assets_Report-${startDateforFileName}-${endDateforFileName}`;
      //creating new work book and adding new work sheet
      const workbook = new exceljs.Workbook();
      const worksheets: { [key: string]: any } = {};
      if (data[0]) {
        data.map((row: { [key: string]: any }, index: number) => {
          const { ['Sheet Name']: removedKey, ...newRow } = row;
          if (row['Sheet Name'] in worksheets) worksheets[row['Sheet Name']].push(newRow);
          else worksheets[`${row['Sheet Name']}`] = [{ ...newRow }];
        });
        for (const [key, value] of Object.entries(worksheets)) {
          const worksheet = workbook.addWorksheet(`${key}`);
          const mainHeading = [process.env.NEXT_PUBLIC_ORG_NAME, '', '', '', 'Assets', '', '', '', '', '', 'Inventory'];
          worksheet.addRow(mainHeading);
          const mainHeadingRow = worksheet.getRow(1);
          mainHeadingRow.font = { bold: true, size: 16 };
          mainHeadingRow.alignment = { horizontal: 'center', vertical: 'middle' };
          worksheet.mergeCells('A1', 'D3');
          // worksheet.mergeCells('D1', 'D3');
          worksheet.mergeCells('E1', 'J3');
          worksheet.mergeCells('K1', 'O3');
          const workSheetColumnNames: { header: string; key: string }[] = [];
          const columnNamesFromDb = Object.keys(value[0]);
          //worksheet column names from db if we have atleast one ticket in history
          columnNamesFromDb.forEach((columnName) => {
            workSheetColumnNames.push({
              header: columnName,
              key: columnName,
            });
          });
          //column names styling
          const headerRow = worksheet.addRow(workSheetColumnNames.map((column) => column.header));
          headerRow.font = { bold: true, size: 13 };
          headerRow.alignment = { horizontal: 'left' };
          // Auto fitting column widths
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
          value.forEach((item: any) => {
            const newRow = Object.values(item);
            const addedRow = worksheet.addRow(newRow);
            addedRow.alignment = { horizontal: 'left' };
          });
        }
      } else {
        workbook.addWorksheet(`No Data`);
      }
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

export default AssetsDownloadReport;
