"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { MapPin, Building2, Clock, DollarSign, GraduationCap, Star, ArrowLeft, ExternalLink } from "lucide-react"
import Link from "next/link"
import FeedbackDialog from "@/components/feedback-dialog"
import { MessageSquare } from "lucide-react"
import type { RecommendationResult } from "@/hooks/use-recommendations"

export default function ResultsPage() {
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const searchParams = useSearchParams()

  useEffect(() => {
    // In a real app, this would come from the API or be passed via state
    // For demo purposes, we'll simulate some results
    const simulateResults = () => {
      const mockRecommendations: RecommendationResult[] = [
        {
          internship: {
            id: "1",
            title: "Software Engineering Intern",
            company: "TechCorp Inc.",
            description:
              "Join our dynamic software engineering team to work on cutting-edge web applications using modern technologies.",
            requirements: ["Currently pursuing Computer Science or related degree", "Strong problem-solving skills"],
            skills_required: ["JavaScript", "React", "Node.js", "Git", "SQL"],
            location: "San Francisco, CA",
            location_type: "hybrid",
            industry: "Technology",
            duration_months: 3,
            stipend_amount: 5000,
            match_score: 0.92,
            explanation:
              "This Software Engineering Intern position at TechCorp Inc. is recommended because of your strong skill alignment (85% match), excellent location fit, and perfect industry match.",
          },
          match_score: 0.92,
          matching_factors: {
            skills_match: 0.85,
            location_match: 0.95,
            industry_match: 1.0,
            education_match: 0.9,
            experience_match: 0.88,
            interest_match: 0.92,
          },
        },
        {
          internship: {
            id: "2",
            title: "UX/UI Design Intern",
            company: "Design Studio Alpha",
            description: "Collaborate with our design team to create user-centered digital experiences.",
            requirements: ["Design or HCI background", "Portfolio of design work"],
            skills_required: ["Figma", "Adobe XD", "User Research", "Prototyping", "HTML/CSS"],
            location: "Austin, TX",
            location_type: "hybrid",
            industry: "Design",
            duration_months: 3,
            stipend_amount: 4000,
            match_score: 0.78,
            explanation:
              "This UX/UI Design Intern position at Design Studio Alpha aligns with your interests and offers good location compatibility.",
          },
          match_score: 0.78,
          matching_factors: {
            skills_match: 0.65,
            location_match: 0.8,
            industry_match: 0.9,
            education_match: 0.85,
            experience_match: 0.75,
            interest_match: 0.88,
          },
        },
      ]

      setRecommendations(mockRecommendations)
      setIsLoading(false)
    }

    setTimeout(simulateResults, 1000) // Simulate loading
  }, [])

  const getMatchColor = (score: number) => {
    if (score >= 0.8) return "text-green-600"
    if (score >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const getMatchLabel = (score: number) => {
    if (score >= 0.9) return "Excellent Match"
    if (score >= 0.8) return "Great Match"
    if (score >= 0.7) return "Good Match"
    if (score >= 0.6) return "Fair Match"
    return "Potential Match"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-white text-lg">
                Analyzing your profile and generating personalized recommendations...
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/form"
              className="inline-flex items-center text-purple-200 hover:text-white mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Form
            </Link>
            <h1 className="text-4xl font-bold text-white mb-2">Your Personalized Recommendations</h1>
            <p className="text-purple-200 text-lg">
              We found {recommendations.length} internship opportunities that match your profile
            </p>
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid gap-6 lg:gap-8">
          {recommendations.map((recommendation, index) => (
            <Card
              key={recommendation.internship.id}
              className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant="secondary" className="bg-purple-600 text-white">
                        #{index + 1}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`${getMatchColor(recommendation.match_score)} border-current`}
                      >
                        <Star className="h-3 w-3 mr-1" />
                        {Math.round(recommendation.match_score * 100)}% Match
                      </Badge>
                      <Badge variant="outline" className="text-purple-200 border-purple-300">
                        {getMatchLabel(recommendation.match_score)}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl text-white mb-1">{recommendation.internship.title}</CardTitle>
                    <CardDescription className="text-purple-200 text-lg flex items-center">
                      <Building2 className="h-4 w-4 mr-2" />
                      {recommendation.internship.company}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Key Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center text-purple-200">
                    <MapPin className="h-4 w-4 mr-2 text-purple-300" />
                    <div>
                      <p className="text-sm font-medium text-white">{recommendation.internship.location}</p>
                      <p className="text-xs capitalize">{recommendation.internship.location_type}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-purple-200">
                    <Clock className="h-4 w-4 mr-2 text-purple-300" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {recommendation.internship.duration_months} months
                      </p>
                      <p className="text-xs">Duration</p>
                    </div>
                  </div>
                  <div className="flex items-center text-purple-200">
                    <DollarSign className="h-4 w-4 mr-2 text-purple-300" />
                    <div>
                      <p className="text-sm font-medium text-white">${recommendation.internship.stipend_amount}</p>
                      <p className="text-xs">Monthly stipend</p>
                    </div>
                  </div>
                  <div className="flex items-center text-purple-200">
                    <GraduationCap className="h-4 w-4 mr-2 text-purple-300" />
                    <div>
                      <p className="text-sm font-medium text-white capitalize">{recommendation.internship.industry}</p>
                      <p className="text-xs">Industry</p>
                    </div>
                  </div>
                </div>

                <Separator className="bg-white/20" />

                {/* Description */}
                <div>
                  <h4 className="text-white font-semibold mb-2">About this role</h4>
                  <p className="text-purple-200 text-sm leading-relaxed">{recommendation.internship.description}</p>
                </div>

                {/* Skills Required */}
                <div>
                  <h4 className="text-white font-semibold mb-3">Skills Required</h4>
                  <div className="flex flex-wrap gap-2">
                    {recommendation.internship.skills_required.map((skill) => (
                      <Badge key={skill} variant="outline" className="text-purple-200 border-purple-300">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Match Breakdown */}
                <div>
                  <h4 className="text-white font-semibold mb-3">Match Analysis</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(recommendation.matching_factors).map(([factor, score]) => (
                      <div key={factor} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-purple-200 capitalize">{factor.replace("_", " ")}</span>
                          <span className="text-white font-medium">{Math.round(score * 100)}%</span>
                        </div>
                        <Progress value={score * 100} className="h-2 bg-white/20" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Explanation */}
                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <h4 className="text-white font-semibold mb-2 flex items-center">
                    <Star className="h-4 w-4 mr-2 text-yellow-400" />
                    Why this matches you
                  </h4>
                  <p className="text-purple-200 text-sm leading-relaxed">{recommendation.internship.explanation}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white">
                    Apply Now
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    className="border-purple-300 text-purple-200 hover:bg-white/10 bg-transparent"
                  >
                    Save for Later
                  </Button>
                  <FeedbackDialog
                    internshipId={recommendation.internship.id}
                    internshipTitle={recommendation.internship.title}
                    onFeedbackSubmit={(feedback) => {
                      console.log("Feedback submitted:", feedback)
                      // You could update local state here to show feedback was submitted
                    }}
                  >
                    <Button
                      variant="outline"
                      className="border-purple-300 text-purple-200 hover:bg-white/10 bg-transparent"
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Feedback
                    </Button>
                  </FeedbackDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-12 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h3 className="text-white text-xl font-semibold mb-2">Want more recommendations?</h3>
            <p className="text-purple-200 mb-4">
              Update your preferences or skills to get fresh recommendations tailored to your evolving interests.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                asChild
                variant="outline"
                className="border-purple-300 text-purple-200 hover:bg-white/10 bg-transparent"
              >
                <Link href="/form">Update Profile</Link>
              </Button>
              <Button asChild className="bg-purple-600 hover:bg-purple-700 text-white">
                <Link href="/">Find More Opportunities</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
