import { Router } from "express";

const router = Router();

export const CATEGORIES = [
  { id: 1, name: "ICT & Technology", slug: "ict", iconName: "Monitor", jobCount: 0 },
  { id: 2, name: "Finance & Banking", slug: "finance", iconName: "DollarSign", jobCount: 0 },
  { id: 3, name: "Engineering", slug: "engineering", iconName: "Settings", jobCount: 0 },
  { id: 4, name: "Healthcare & Medical", slug: "medical", iconName: "Heart", jobCount: 0 },
  { id: 5, name: "Government & Public Sector", slug: "government", iconName: "Building2", jobCount: 0 },
  { id: 6, name: "NGO & Non-Profit", slug: "ngo", iconName: "Globe", jobCount: 0 },
  { id: 7, name: "Sales & Marketing", slug: "sales", iconName: "TrendingUp", jobCount: 0 },
  { id: 8, name: "Education & Training", slug: "education", iconName: "BookOpen", jobCount: 0 },
  { id: 9, name: "Agriculture", slug: "agriculture", iconName: "Leaf", jobCount: 0 },
  { id: 10, name: "Hospitality & Tourism", slug: "hospitality", iconName: "Coffee", jobCount: 0 },
  { id: 11, name: "Legal & Compliance", slug: "legal", iconName: "Scale", jobCount: 0 },
  { id: 12, name: "Human Resources", slug: "hr", iconName: "Users", jobCount: 0 },
];

export const COUNTIES = [
  { id: 1, name: "Baringo", code: 30 },
  { id: 2, name: "Bomet", code: 36 },
  { id: 3, name: "Bungoma", code: 39 },
  { id: 4, name: "Busia", code: 40 },
  { id: 5, name: "Elgeyo-Marakwet", code: 28 },
  { id: 6, name: "Embu", code: 14 },
  { id: 7, name: "Garissa", code: 7 },
  { id: 8, name: "Homa Bay", code: 43 },
  { id: 9, name: "Isiolo", code: 11 },
  { id: 10, name: "Kajiado", code: 34 },
  { id: 11, name: "Kakamega", code: 37 },
  { id: 12, name: "Kericho", code: 35 },
  { id: 13, name: "Kiambu", code: 22 },
  { id: 14, name: "Kilifi", code: 3 },
  { id: 15, name: "Kirinyaga", code: 20 },
  { id: 16, name: "Kisii", code: 45 },
  { id: 17, name: "Kisumu", code: 42 },
  { id: 18, name: "Kitui", code: 15 },
  { id: 19, name: "Kwale", code: 2 },
  { id: 20, name: "Laikipia", code: 31 },
  { id: 21, name: "Lamu", code: 5 },
  { id: 22, name: "Machakos", code: 16 },
  { id: 23, name: "Makueni", code: 17 },
  { id: 24, name: "Mandera", code: 9 },
  { id: 25, name: "Marsabit", code: 10 },
  { id: 26, name: "Meru", code: 12 },
  { id: 27, name: "Migori", code: 44 },
  { id: 28, name: "Mombasa", code: 1 },
  { id: 29, name: "Murang'a", code: 21 },
  { id: 30, name: "Nairobi", code: 47 },
  { id: 31, name: "Nakuru", code: 32 },
  { id: 32, name: "Nandi", code: 29 },
  { id: 33, name: "Narok", code: 33 },
  { id: 34, name: "Nyamira", code: 46 },
  { id: 35, name: "Nyandarua", code: 18 },
  { id: 36, name: "Nyeri", code: 19 },
  { id: 37, name: "Samburu", code: 25 },
  { id: 38, name: "Siaya", code: 41 },
  { id: 39, name: "Taita-Taveta", code: 6 },
  { id: 40, name: "Tana River", code: 4 },
  { id: 41, name: "Tharaka-Nithi", code: 13 },
  { id: 42, name: "Trans Nzoia", code: 26 },
  { id: 43, name: "Turkana", code: 23 },
  { id: 44, name: "Uasin Gishu", code: 27 },
  { id: 45, name: "Vihiga", code: 38 },
  { id: 46, name: "Wajir", code: 8 },
  { id: 47, name: "West Pokot", code: 24 },
];

// GET /api/categories
router.get("/categories", (_req, res) => {
  res.json(CATEGORIES);
});

// GET /api/counties
router.get("/counties", (_req, res) => {
  res.json(COUNTIES);
});

export default router;
