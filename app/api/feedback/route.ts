import { createClient } from "@/lib/supabase/server"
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
    const { internshipId, rating, isHelpful, feedbackText } = body

    // Get the candidate profile
    const { data: candidateProfile, error: profileError } = await supabase
      .from("candidate_profiles")
      .select("id")
      .eq("user_id", user.id)
      .single()

    if (profileError || !candidateProfile) {
      return NextResponse.json({ error: "Candidate profile not found" }, { status: 404 })
    }

    // Get the recommendation
    const { data: recommendation, error: recError } = await supabase
      .from("recommendations")
      .select("id")
      .eq("candidate_profile_id", candidateProfile.id)
      .eq("internship_id", internshipId)
      .single()

    if (recError || !recommendation) {
      return NextResponse.json({ error: "Recommendation not found" }, { status: 404 })
    }

    // Insert feedback
    const { data: feedback, error: feedbackError } = await supabase
      .from("feedback")
      .insert({
        candidate_profile_id: candidateProfile.id,
        recommendation_id: recommendation.id,
        rating,
        is_helpful: isHelpful,
        feedback_text: feedbackText || null,
      })
      .select()
      .single()

    if (feedbackError) {
      throw feedbackError
    }

    return NextResponse.json({
      success: true,
      feedback,
    })
  } catch (error) {
    console.error("Feedback API error:", error)
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const internshipId = searchParams.get("internshipId")

    if (!internshipId) {
      return NextResponse.json({ error: "Internship ID required" }, { status: 400 })
    }

    // Get feedback statistics for this internship
    const { data: feedbackStats, error } = await supabase
      .from("feedback")
      .select(`
        rating,
        is_helpful,
        feedback_text,
        created_at,
        recommendations!inner(internship_id)
      `)
      .eq("recommendations.internship_id", internshipId)

    if (error) {
      throw error
    }

    // Calculate statistics
    const totalFeedback = feedbackStats?.length || 0
    const averageRating = totalFeedback > 0 ? feedbackStats.reduce((sum, f) => sum + f.rating, 0) / totalFeedback : 0
    const helpfulCount = feedbackStats?.filter((f) => f.is_helpful === true).length || 0
    const helpfulPercentage = totalFeedback > 0 ? (helpfulCount / totalFeedback) * 100 : 0

    return NextResponse.json({
      success: true,
      stats: {
        totalFeedback,
        averageRating: Math.round(averageRating * 10) / 10,
        helpfulPercentage: Math.round(helpfulPercentage),
        recentFeedback: feedbackStats?.slice(-5) || [],
      },
    })
  } catch (error) {
    console.error("Feedback GET API error:", error)
    return NextResponse.json({ error: "Failed to get feedback" }, { status: 500 })
  }
}
