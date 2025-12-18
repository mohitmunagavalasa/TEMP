// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_CATEGORIES_BY_DEPARTMENT } from '../../../src/utils/middleware/data-queries';

const Categories = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'POST') {
    const selectedDepartment = req.body.selectedDepartment;
    // const filtered = allCategories.filter((c) => c.departmentId === departmentId);
    const filtered = await DataService.executeQuery(GET_CATEGORIES_BY_DEPARTMENT, { department: selectedDepartment });

    if (filtered.length > 0) {
      res.status(200).json(filtered);
    } else {
      res.status(404).json({ message: `categories with department Id: ${selectedDepartment} not found.` });
    }
  }
};

export default Categories;
