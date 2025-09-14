import { createClient } from "@/lib/supabase/server"
import { InternshipRecommendationEngine } from "@/lib/recommendation-engine"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { candidateData } = body

    // Get or create candidate profile
    let candidateProfile
    const { data: existingProfile } = await supabase
      .from("candidate_profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (existingProfile) {
      // Update existing profile
      const { data: updatedProfile, error: updateError } = await supabase
        .from("candidate_profiles")
        .update({
          full_name: candidateData.fullName,
          email: candidateData.email,
          phone: candidateData.phone,
          education_level: candidateData.educationLevel,
          field_of_study: candidateData.fieldOfStudy,
          graduation_year: candidateData.graduationYear,
          skills: candidateData.skills,
          interests: candidateData.interests,
          preferred_locations: candidateData.preferredLocations,
          preferred_location_type: candidateData.preferredLocationType,
          preferred_industries: candidateData.preferredIndustries,
          experience_level: candidateData.experienceLevel,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingProfile.id)
        .select()
        .single()

      if (updateError) throw updateError
      candidateProfile = updatedProfile
    } else {
      // Create new profile
      const { data: newProfile, error: insertError } = await supabase
        .from("candidate_profiles")
        .insert({
          user_id: user.id,
          full_name: candidateData.fullName,
          email: candidateData.email,
          phone: candidateData.phone,
          education_level: candidateData.educationLevel,
          field_of_study: candidateData.fieldOfStudy,
          graduation_year: candidateData.graduationYear,
          skills: candidateData.skills,
          interests: candidateData.interests,
          preferred_locations: candidateData.preferredLocations,
          preferred_location_type: candidateData.preferredLocationType,
          preferred_industries: candidateData.preferredIndustries,
          experience_level: candidateData.experienceLevel,
        })
        .select()
        .single()

      if (insertError) throw insertError
      candidateProfile = newProfile
    }

    // Fetch active internships
    const { data: internships, error: internshipsError } = await supabase
      .from("internships")
      .select("*")
      .eq("is_active", true)

    if (internshipsError) throw internshipsError

    // Generate recommendations using AI engine
    const engine = new InternshipRecommendationEngine()
    const recommendations = engine.generateRecommendations(candidateProfile, internships || [], 10)

    // Store recommendations in database
    const recommendationInserts = recommendations.map((rec) => ({
      candidate_profile_id: candidateProfile.id,
      internship_id: rec.internship.id,
      match_score: rec.match_score,
      matching_factors: rec.matching_factors,
    }))

    // Clear existing recommendations for this candidate
    await supabase.from("recommendations").delete().eq("candidate_profile_id", candidateProfile.id)

    // Insert new recommendations
    if (recommendationInserts.length > 0) {
      const { error: recError } = await supabase.from("recommendations").insert(recommendationInserts)

      if (recError) console.error("Error storing recommendations:", recError)
    }

    return NextResponse.json({
      success: true,
      recommendations: recommendations.map((rec) => ({
        ...rec,
        internship: {
          ...rec.internship,
          match_score: rec.match_score,
          explanation: rec.explanation,
        },
      })),
    })
  } catch (error) {
    console.error("Recommendation API error:", error)
    return NextResponse.json({ error: "Failed to generate recommendations" }, { status: 500 })
  }
}
