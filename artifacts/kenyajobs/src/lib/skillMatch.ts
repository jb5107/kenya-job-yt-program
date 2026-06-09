// Calculate how well a seeker's skills match a job
export function computeSkillMatch(
  userSkills: string[],
  jobTitle: string,
  jobCategory: string,
  jobDescription?: string | null,
  jobRequirements?: string | null,
): { score: number; matched: string[]; label: string; color: string } {
  if (!userSkills || userSkills.length === 0) return { score: 0, matched: [], label: "Build your profile", color: "text-gray-400" };

  const text = [jobTitle, jobCategory, jobDescription, jobRequirements]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matched = userSkills.filter(skill => text.includes(skill.toLowerCase()));
  const score = Math.min(100, Math.round((matched.length / Math.max(userSkills.length, 3)) * 100));

  let label: string;
  let color: string;
  if (score >= 70) { label = "Great match"; color = "text-green-600"; }
  else if (score >= 40) { label = "Good match"; color = "text-blue-600"; }
  else if (score >= 20) { label = "Partial match"; color = "text-amber-600"; }
  else { label = "Low match"; color = "text-gray-500"; }

  return { score, matched, label, color };
}

export function getProfileCompletion(profile: Record<string, any> | null, user: Record<string, any> | null): { percent: number; missing: string[] } {
  const missing: string[] = [];
  if (!user?.fullName) missing.push("Full name");
  if (!user?.phone) missing.push("Phone number");
  if (!profile?.headline) missing.push("Professional headline");
  if (!profile?.summary) missing.push("Career summary");
  if (!profile?.county) missing.push("Location / county");
  if (!profile?.skills?.length) missing.push("Skills");
  if (!profile?.experienceYears) missing.push("Years of experience");
  if (!profile?.educationLevel) missing.push("Education level");
  if (!profile?.cvUrl) missing.push("CV / Resume URL");

  const total = 9;
  const percent = Math.round(((total - missing.length) / total) * 100);
  return { percent, missing };
}
