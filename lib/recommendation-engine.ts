// AI-powered recommendation engine for matching candidates with internships
export interface CandidateProfile {
  id: string
  full_name: string
  education_level: "high_school" | "bachelors" | "masters" | "phd"
  field_of_study: string
  graduation_year: number
  skills: string[]
  interests: string[]
  preferred_locations: string[]
  preferred_location_type: "remote" | "hybrid" | "onsite" | "any"
  preferred_industries: string[]
  experience_level: "beginner" | "intermediate" | "advanced"
}

export interface Internship {
  id: string
  title: string
  company: string
  description: string
  requirements: string[]
  skills_required: string[]
  location: string
  location_type: "remote" | "hybrid" | "onsite"
  industry: string
  duration_months: number
  stipend_amount: number
}

export interface RecommendationResult {
  internship: Internship
  match_score: number
  matching_factors: {
    skills_match: number
    location_match: number
    industry_match: number
    education_match: number
    experience_match: number
    interest_match: number
  }
  explanation: string
}

export class InternshipRecommendationEngine {
  // Calculate skill similarity using Jaccard similarity coefficient
  private calculateSkillsMatch(candidateSkills: string[], requiredSkills: string[]): number {
    if (requiredSkills.length === 0) return 1

    const candidateSkillsLower = candidateSkills.map((s) => s.toLowerCase())
    const requiredSkillsLower = requiredSkills.map((s) => s.toLowerCase())

    const intersection = candidateSkillsLower.filter((skill) =>
      requiredSkillsLower.some((required) => required.includes(skill) || skill.includes(required)),
    ).length

    const union = new Set([...candidateSkillsLower, ...requiredSkillsLower]).size

    return union > 0 ? intersection / union : 0
  }

  // Calculate location preference match
  private calculateLocationMatch(
    candidateLocations: string[],
    candidateLocationType: string,
    internshipLocation: string,
    internshipLocationType: string,
  ): number {
    // Perfect match for remote work
    if (
      internshipLocationType === "remote" &&
      (candidateLocationType === "remote" || candidateLocationType === "any")
    ) {
      return 1
    }

    // Location type compatibility
    let locationTypeScore = 0
    if (candidateLocationType === "any") locationTypeScore = 0.8
    else if (candidateLocationType === internshipLocationType) locationTypeScore = 1
    else if (candidateLocationType === "hybrid" && internshipLocationType === "onsite") locationTypeScore = 0.6
    else if (candidateLocationType === "onsite" && internshipLocationType === "hybrid") locationTypeScore = 0.7
    else locationTypeScore = 0.3

    // Geographic location match
    let geoScore = 0
    if (internshipLocationType === "remote") {
      geoScore = 1
    } else {
      const candidateLocationsLower = candidateLocations.map((l) => l.toLowerCase())
      const internshipLocationLower = internshipLocation.toLowerCase()

      geoScore = candidateLocationsLower.some(
        (loc) => internshipLocationLower.includes(loc) || loc.includes(internshipLocationLower),
      )
        ? 1
        : 0.2
    }

    return (locationTypeScore + geoScore) / 2
  }

  // Calculate industry preference match
  private calculateIndustryMatch(candidateIndustries: string[], internshipIndustry: string): number {
    if (candidateIndustries.length === 0) return 0.5

    const candidateIndustriesLower = candidateIndustries.map((i) => i.toLowerCase())
    const internshipIndustryLower = internshipIndustry.toLowerCase()

    return candidateIndustriesLower.some(
      (industry) => internshipIndustryLower.includes(industry) || industry.includes(internshipIndustryLower),
    )
      ? 1
      : 0.2
  }

  // Calculate education level compatibility
  private calculateEducationMatch(candidateEducation: string, internshipRequirements: string[]): number {
    const educationLevels = {
      high_school: 1,
      bachelors: 2,
      masters: 3,
      phd: 4,
    }

    const candidateLevel = educationLevels[candidateEducation as keyof typeof educationLevels] || 1

    // Check if requirements mention specific education levels
    const requirementsText = internshipRequirements.join(" ").toLowerCase()

    if (requirementsText.includes("phd") || requirementsText.includes("doctorate")) {
      return candidateLevel >= 4 ? 1 : candidateLevel / 4
    } else if (requirementsText.includes("master") || requirementsText.includes("graduate")) {
      return candidateLevel >= 3 ? 1 : candidateLevel / 3
    } else if (requirementsText.includes("bachelor") || requirementsText.includes("degree")) {
      return candidateLevel >= 2 ? 1 : candidateLevel / 2
    }

    return 0.8 // Default good match if no specific education mentioned
  }

  // Calculate experience level match
  private calculateExperienceMatch(candidateExperience: string, internshipRequirements: string[]): number {
    const requirementsText = internshipRequirements.join(" ").toLowerCase()

    if (
      requirementsText.includes("advanced") ||
      requirementsText.includes("senior") ||
      requirementsText.includes("experienced")
    ) {
      return candidateExperience === "advanced" ? 1 : candidateExperience === "intermediate" ? 0.7 : 0.3
    } else if (requirementsText.includes("intermediate") || requirementsText.includes("some experience")) {
      return candidateExperience === "intermediate" ? 1 : candidateExperience === "advanced" ? 0.9 : 0.6
    } else {
      // Most internships are beginner-friendly
      return candidateExperience === "beginner" ? 1 : candidateExperience === "intermediate" ? 0.9 : 0.8
    }
  }

  // Calculate interest alignment
  private calculateInterestMatch(
    candidateInterests: string[],
    internshipDescription: string,
    internshipIndustry: string,
  ): number {
    if (candidateInterests.length === 0) return 0.5

    const searchText = (internshipDescription + " " + internshipIndustry).toLowerCase()
    const matchingInterests = candidateInterests.filter(
      (interest) =>
        searchText.includes(interest.toLowerCase()) ||
        interest.toLowerCase().includes(internshipIndustry.toLowerCase()),
    )

    return matchingInterests.length / candidateInterests.length
  }

  // Generate explanation for the recommendation
  private generateExplanation(factors: RecommendationResult["matching_factors"], internship: Internship): string {
    const strengths: string[] = []
    const improvements: string[] = []

    if (factors.skills_match >= 0.7)
      strengths.push(`strong skill alignment (${Math.round(factors.skills_match * 100)}% match)`)
    else if (factors.skills_match >= 0.4) improvements.push("some skill gaps to bridge")
    else improvements.push("significant skill development needed")

    if (factors.location_match >= 0.8) strengths.push("excellent location fit")
    else if (factors.location_match >= 0.5) strengths.push("good location compatibility")
    else improvements.push("location preferences may not align")

    if (factors.industry_match >= 0.8) strengths.push("perfect industry match")
    else if (factors.industry_match >= 0.5) strengths.push("related industry experience")

    if (factors.education_match >= 0.8) strengths.push("education requirements well met")
    if (factors.experience_match >= 0.8) strengths.push("appropriate experience level")
    if (factors.interest_match >= 0.6) strengths.push("aligns with your interests")

    let explanation = `This ${internship.title} position at ${internship.company}`

    if (strengths.length > 0) {
      explanation += ` is recommended because of your ${strengths.join(", ")}.`
    }

    if (improvements.length > 0) {
      explanation += ` Consider developing skills in ${internship.skills_required.slice(0, 3).join(", ")} to strengthen your application.`
    }

    return explanation
  }

  // Main recommendation function
  public generateRecommendations(
    candidate: CandidateProfile,
    internships: Internship[],
    limit = 10,
  ): RecommendationResult[] {
    const recommendations: RecommendationResult[] = []

    for (const internship of internships) {
      const factors = {
        skills_match: this.calculateSkillsMatch(candidate.skills, internship.skills_required),
        location_match: this.calculateLocationMatch(
          candidate.preferred_locations,
          candidate.preferred_location_type,
          internship.location,
          internship.location_type,
        ),
        industry_match: this.calculateIndustryMatch(candidate.preferred_industries, internship.industry),
        education_match: this.calculateEducationMatch(candidate.education_level, internship.requirements),
        experience_match: this.calculateExperienceMatch(candidate.experience_level, internship.requirements),
        interest_match: this.calculateInterestMatch(candidate.interests, internship.description, internship.industry),
      }

      // Weighted average for overall match score
      const weights = {
        skills_match: 0.25,
        location_match: 0.2,
        industry_match: 0.15,
        education_match: 0.15,
        experience_match: 0.15,
        interest_match: 0.1,
      }

      const match_score = Object.entries(factors).reduce((sum, [key, value]) => {
        return sum + value * weights[key as keyof typeof weights]
      }, 0)

      const explanation = this.generateExplanation(factors, internship)

      recommendations.push({
        internship,
        match_score: Math.round(match_score * 100) / 100,
        matching_factors: factors,
        explanation,
      })
    }

    // Sort by match score and return top recommendations
    return recommendations.sort((a, b) => b.match_score - a.match_score).slice(0, limit)
  }
}
