"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, ArrowRight, GraduationCap, MapPin, Heart, Briefcase, Mic, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function CandidateForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState(null)
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    education: "",
    major: "",
    graduationYear: "",
    location: "",
    skills: [] as string[],
    interests: [] as string[],
    experience: "",
    additionalInfo: "",
  })

  const skillOptions = [
    "JavaScript",
    "Python",
    "React",
    "Node.js",
    "SQL",
    "Data Analysis",
    "Project Management",
    "Marketing",
    "Design",
    "Communication",
    "Leadership",
    "Problem Solving",
    "Research",
    "Writing",
    "Excel",
    "PowerPoint",
  ]

  const interestOptions = [
    "Technology",
    "Finance",
    "Healthcare",
    "Education",
    "Marketing",
    "Consulting",
    "Startups",
    "Non-profit",
    "Government",
    "Media",
    "E-commerce",
    "Gaming",
    "Sustainability",
    "AI/ML",
    "Cybersecurity",
  ]

  const handleSkillToggle = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill) ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
    }))
  }

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 4))
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1))

  const handleSubmit = async () => {
    setIsSubmitting(true)

    try {
      const candidateData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        educationLevel: formData.education,
        fieldOfStudy: formData.major,
        graduationYear: Number.parseInt(formData.graduationYear),
        skills: formData.skills,
        interests: formData.interests,
        preferredLocations: [formData.location],
        preferredLocationType: formData.location.toLowerCase().includes("remote") ? "remote" : "on-site",
        preferredIndustries: formData.interests,
        experienceLevel: formData.experience ? "some" : "entry",
      }

      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ candidateData }),
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        sessionStorage.setItem("recommendations", JSON.stringify(data.recommendations))
        router.push("/results")
      } else {
        const error = await response.json()
        console.error("API Error:", error)
        if (response.status === 401) {
          alert("Your session has expired. Please log in again.")
          router.push("/auth/login")
        } else {
          alert("Failed to generate recommendations. Please try again.")
        }
      }
    } catch (error) {
      console.error("Submission error:", error)
      alert("An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser()
        if (error || !user) {
          router.push("/auth/login")
          return
        }
        setUser(user)
        setFormData((prev) => ({ ...prev, email: user.email }))
      } catch (error) {
        console.error("Auth check error:", error)
        router.push("/auth/login")
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router, supabase])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Checking authentication...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-32 h-32 border border-white/20 rounded-lg rotate-12"></div>
        <div className="absolute top-40 right-20 w-24 h-24 border border-white/20 rounded-lg -rotate-12"></div>
        <div className="absolute bottom-40 left-20 w-40 h-40 border border-white/20 rounded-lg rotate-45"></div>
      </div>

      <div className="relative z-10 p-6">
        <Link href="/" className="inline-flex items-center text-white/80 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-6 pb-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/80 text-sm">Step {currentStep} of 4</span>
            <span className="text-white/80 text-sm">{Math.round((currentStep / 4) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-purple-900">
              {currentStep === 1 && "Personal & Education Details"}
              {currentStep === 2 && "Skills & Experience"}
              {currentStep === 3 && "Interests & Preferences"}
              {currentStep === 4 && "Location & Additional Info"}
            </CardTitle>
            <CardDescription className="text-purple-700">
              {currentStep === 1 && "Tell us about your personal and educational background"}
              {currentStep === 2 && "What skills do you have?"}
              {currentStep === 3 && "What industries interest you?"}
              {currentStep === 4 && "Where would you like to work?"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-purple-700 mb-4">
                  <GraduationCap className="w-5 h-5" />
                  <span className="font-medium">Personal & Education Details</span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number (Optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="education">Current Education Level</Label>
                  <Select
                    value={formData.education}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, education: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your education level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high-school">High School</SelectItem>
                      <SelectItem value="bachelors">Bachelor's Degree</SelectItem>
                      <SelectItem value="masters">Master's Degree</SelectItem>
                      <SelectItem value="phd">PhD</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="major">Field of Study / Major</Label>
                  <Input
                    id="major"
                    placeholder="e.g., Computer Science, Business, Engineering"
                    value={formData.major}
                    onChange={(e) => setFormData((prev) => ({ ...prev, major: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="graduationYear">Expected Graduation Year</Label>
                  <Select
                    value={formData.graduationYear}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, graduationYear: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024">2024</SelectItem>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2026">2026</SelectItem>
                      <SelectItem value="2027">2027</SelectItem>
                      <SelectItem value="2028">2028</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-purple-700 mb-4">
                  <Briefcase className="w-5 h-5" />
                  <span className="font-medium">Skills & Experience</span>
                </div>

                <div className="space-y-2">
                  <Label>Select Your Skills (choose all that apply)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {skillOptions.map((skill) => (
                      <div key={skill} className="flex items-center space-x-2">
                        <Checkbox
                          id={skill}
                          checked={formData.skills.includes(skill)}
                          onCheckedChange={() => handleSkillToggle(skill)}
                        />
                        <Label htmlFor={skill} className="text-sm cursor-pointer">
                          {skill}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">Previous Experience (Optional)</Label>
                  <Textarea
                    id="experience"
                    placeholder="Describe any relevant work experience, projects, or achievements..."
                    value={formData.experience}
                    onChange={(e) => setFormData((prev) => ({ ...prev, experience: e.target.value }))}
                    rows={4}
                  />
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-purple-700 mb-4">
                  <Heart className="w-5 h-5" />
                  <span className="font-medium">Interests & Preferences</span>
                </div>

                <div className="space-y-2">
                  <Label>Industries of Interest (choose all that apply)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {interestOptions.map((interest) => (
                      <div key={interest} className="flex items-center space-x-2">
                        <Checkbox
                          id={interest}
                          checked={formData.interests.includes(interest)}
                          onCheckedChange={() => handleInterestToggle(interest)}
                        />
                        <Label htmlFor={interest} className="text-sm cursor-pointer">
                          {interest}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-purple-700 mb-4">
                  <MapPin className="w-5 h-5" />
                  <span className="font-medium">Location & Additional Info</span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Preferred Location</Label>
                  <Input
                    id="location"
                    placeholder="e.g., New York, Remote, San Francisco"
                    value={formData.location}
                    onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
                  <Textarea
                    id="additionalInfo"
                    placeholder="Anything else you'd like us to know about your preferences or goals..."
                    value={formData.additionalInfo}
                    onChange={(e) => setFormData((prev) => ({ ...prev, additionalInfo: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Mic className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-800">Voice Input Available</span>
                  </div>
                  <p className="text-sm text-purple-700">
                    Click the microphone icon to use voice input for any field (accessibility feature)
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="border-purple-200 text-purple-700 hover:bg-purple-50 bg-transparent"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentStep < 4 ? (
                <Button onClick={nextStep} className="bg-purple-600 hover:bg-purple-700 text-white">
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Recommendations...
                    </>
                  ) : (
                    <>
                      Get Recommendations
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
