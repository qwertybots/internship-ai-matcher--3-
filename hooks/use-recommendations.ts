"use client"

import { useState } from "react"

export interface CandidateFormData {
  fullName: string
  email: string
  phone: string
  educationLevel: "high_school" | "bachelors" | "masters" | "phd"
  fieldOfStudy: string
  graduationYear: number
  skills: string[]
  interests: string[]
  preferredLocations: string[]
  preferredLocationType: "remote" | "hybrid" | "onsite" | "any"
  preferredIndustries: string[]
  experienceLevel: "beginner" | "intermediate" | "advanced"
}

export interface RecommendationResult {
  internship: {
    id: string
    title: string
    company: string
    description: string
    requirements: string[]
    skills_required: string[]
    location: string
    location_type: string
    industry: string
    duration_months: number
    stipend_amount: number
    match_score: number
    explanation: string
  }
  match_score: number
  matching_factors: {
    skills_match: number
    location_match: number
    industry_match: number
    education_match: number
    experience_match: number
    interest_match: number
  }
}

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateRecommendations = async (candidateData: CandidateFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ candidateData }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate recommendations")
      }

      const data = await response.json()
      setRecommendations(data.recommendations)
      return data.recommendations
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    recommendations,
    isLoading,
    error,
    generateRecommendations,
  }
}
