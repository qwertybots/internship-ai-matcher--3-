"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, GraduationCap, MapPin, Briefcase, Edit, Save, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useLanguage } from "@/contexts/language-context"
import { useRouter } from "next/navigation"
import type { User as SupabaseUser } from "@supabase/supabase-js"

interface CandidateProfile {
  id: string
  user_id: string
  full_name: string
  email: string
  phone: string
  education_level: string
  field_of_study: string
  graduation_year: number
  skills: string[]
  interests: string[]
  preferred_locations: string[]
  preferred_location_type: string
  preferred_industries: string[]
  experience_level: string
  resume_url?: string
  portfolio_url?: string
  linkedin_url?: string
  github_url?: string
}

export default function ProfilePage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<CandidateProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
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
      await fetchProfile(user.id)
    } catch (error) {
      console.error("Error checking user:", error)
      router.push("/auth/login")
    } finally {
      setLoading(false)
    }
  }

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase.from("candidate_profiles").select("*").eq("user_id", userId).single()

      if (error && error.code !== "PGRST116") {
        throw error
      }

      setProfile(data)
    } catch (error) {
      console.error("Error fetching profile:", error)
    }
  }

  const handleSave = async () => {
    if (!profile || !user) return

    setSaving(true)
    try {
      const { error } = await supabase.from("candidate_profiles").upsert({
        ...profile,
        user_id: user.id,
        updated_at: new Date().toISOString(),
      })

      if (error) throw error

      setEditing(false)
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: keyof CandidateProfile, value: any) => {
    if (!profile) return
    setProfile({ ...profile, [field]: value })
  }

  const handleArrayInputChange = (field: keyof CandidateProfile, value: string) => {
    if (!profile) return
    const array = value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
    setProfile({ ...profile, [field]: array })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 flex items-center justify-center">
        <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-8 text-center">
          <CardContent>
            <h2 className="text-white text-2xl font-bold mb-4">Complete Your Profile</h2>
            <p className="text-purple-100 mb-6">Create your profile to get personalized internship recommendations</p>
            <Button className="bg-white text-purple-700 hover:bg-purple-50" onClick={() => router.push("/form")}>
              Complete Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">My Profile</h1>
            <p className="text-purple-100">Manage your profile information</p>
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                  onClick={() => setEditing(false)}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button className="bg-white text-purple-700 hover:bg-purple-50" onClick={handleSave} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 bg-transparent"
                onClick={() => setEditing(true)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-purple-100">Full Name</Label>
                    {editing ? (
                      <Input
                        value={profile.full_name || ""}
                        onChange={(e) => handleInputChange("full_name", e.target.value)}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    ) : (
                      <p className="text-white mt-1">{profile.full_name || "Not provided"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-purple-100">Email</Label>
                    {editing ? (
                      <Input
                        value={profile.email || ""}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    ) : (
                      <p className="text-white mt-1">{profile.email || "Not provided"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-purple-100">Phone</Label>
                    {editing ? (
                      <Input
                        value={profile.phone || ""}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    ) : (
                      <p className="text-white mt-1">{profile.phone || "Not provided"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-purple-100">Experience Level</Label>
                    {editing ? (
                      <Select
                        value={profile.experience_level || ""}
                        onValueChange={(value) => handleInputChange("experience_level", value)}
                      >
                        <SelectTrigger className="bg-white/20 border-white/30 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-white mt-1 capitalize">{profile.experience_level || "Not provided"}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Education */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Education
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-purple-100">Education Level</Label>
                    {editing ? (
                      <Select
                        value={profile.education_level || ""}
                        onValueChange={(value) => handleInputChange("education_level", value)}
                      >
                        <SelectTrigger className="bg-white/20 border-white/30 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high_school">High School</SelectItem>
                          <SelectItem value="bachelors">Bachelor's</SelectItem>
                          <SelectItem value="masters">Master's</SelectItem>
                          <SelectItem value="phd">PhD</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="text-white mt-1 capitalize">
                        {profile.education_level?.replace("_", " ") || "Not provided"}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-purple-100">Field of Study</Label>
                    {editing ? (
                      <Input
                        value={profile.field_of_study || ""}
                        onChange={(e) => handleInputChange("field_of_study", e.target.value)}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    ) : (
                      <p className="text-white mt-1">{profile.field_of_study || "Not provided"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-purple-100">Graduation Year</Label>
                    {editing ? (
                      <Input
                        type="number"
                        value={profile.graduation_year || ""}
                        onChange={(e) => handleInputChange("graduation_year", Number.parseInt(e.target.value))}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    ) : (
                      <p className="text-white mt-1">{profile.graduation_year || "Not provided"}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills & Interests */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Briefcase className="w-5 h-5 mr-2" />
                  Skills & Interests
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-purple-100">Skills</Label>
                  {editing ? (
                    <Textarea
                      value={profile.skills?.join(", ") || ""}
                      onChange={(e) => handleArrayInputChange("skills", e.target.value)}
                      placeholder="Enter skills separated by commas"
                      className="bg-white/20 border-white/30 text-white"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profile.skills?.map((skill, index) => (
                        <Badge key={index} variant="outline" className="border-white/30 text-white">
                          {skill}
                        </Badge>
                      )) || <p className="text-white">No skills added</p>}
                    </div>
                  )}
                </div>
                <div>
                  <Label className="text-purple-100">Interests</Label>
                  {editing ? (
                    <Textarea
                      value={profile.interests?.join(", ") || ""}
                      onChange={(e) => handleArrayInputChange("interests", e.target.value)}
                      placeholder="Enter interests separated by commas"
                      className="bg-white/20 border-white/30 text-white"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profile.interests?.map((interest, index) => (
                        <Badge key={index} variant="outline" className="border-white/30 text-white">
                          {interest}
                        </Badge>
                      )) || <p className="text-white">No interests added</p>}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Preferences */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-purple-100">Preferred Industries</Label>
                  {editing ? (
                    <Textarea
                      value={profile.preferred_industries?.join(", ") || ""}
                      onChange={(e) => handleArrayInputChange("preferred_industries", e.target.value)}
                      placeholder="Enter industries separated by commas"
                      className="bg-white/20 border-white/30 text-white"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {profile.preferred_industries?.map((industry, index) => (
                        <Badge key={index} variant="secondary" className="bg-purple-500/20 text-purple-100 text-xs">
                          {industry}
                        </Badge>
                      )) || <p className="text-white text-sm">No preferences set</p>}
                    </div>
                  )}
                </div>
                <div>
                  <Label className="text-purple-100">Location Type</Label>
                  {editing ? (
                    <Select
                      value={profile.preferred_location_type || ""}
                      onValueChange={(value) => handleInputChange("preferred_location_type", value)}
                    >
                      <SelectTrigger className="bg-white/20 border-white/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="remote">Remote</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                        <SelectItem value="onsite">On-site</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-white mt-1 capitalize">{profile.preferred_location_type || "Not specified"}</p>
                  )}
                </div>
                <div>
                  <Label className="text-purple-100">Preferred Locations</Label>
                  {editing ? (
                    <Textarea
                      value={profile.preferred_locations?.join(", ") || ""}
                      onChange={(e) => handleArrayInputChange("preferred_locations", e.target.value)}
                      placeholder="Enter locations separated by commas"
                      className="bg-white/20 border-white/30 text-white"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {profile.preferred_locations?.map((location, index) => (
                        <Badge key={index} variant="outline" className="border-white/30 text-white text-xs">
                          {location}
                        </Badge>
                      )) || <p className="text-white text-sm">No locations specified</p>}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full bg-white text-purple-700 hover:bg-purple-50"
                  onClick={() => router.push("/form")}
                >
                  Update Preferences
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-white/30 text-white hover:bg-white/10 bg-transparent"
                  onClick={() => router.push("/results")}
                >
                  View Recommendations
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-white/30 text-white hover:bg-white/10 bg-transparent"
                  onClick={() => router.push("/internships")}
                >
                  Browse All Internships
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
