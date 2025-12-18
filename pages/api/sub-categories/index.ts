// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { GET_SUBCATEGORIES_BY_CATEGORY } from '@utils/middleware/data-queries';
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';

const SubCategories = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'POST') {
    // const filtered = allCategories.filter((c) => c.categoryId === categoryId);
    const filtered = await DataService.executeQuery(GET_SUBCATEGORIES_BY_CATEGORY, {
      category: req.body.category,
      department: req.body.department,
    });

    if (filtered.length >= 0) {
      res.status(200).json(filtered);
    } else {
      res.status(404).json({ message: `sub categories with category ${req.body.category} not found.` });
    }
  }
};

export default SubCategories;
