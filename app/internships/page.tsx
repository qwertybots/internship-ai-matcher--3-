"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Calendar, DollarSign, Clock, Search, Filter } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useLanguage } from "@/contexts/language-context"
import Link from "next/link"

interface Internship {
  id: string
  title: string
  company: string
  description: string
  location: string
  location_type: string
  industry: string
  duration_months: number
  stipend_amount: number
  application_deadline: string
  start_date: string
  requirements: string[]
  skills_required: string[]
  is_active: boolean
}

export default function InternshipsPage() {
  const { t } = useLanguage()
  const [internships, setInternships] = useState<Internship[]>([])
  const [filteredInternships, setFilteredInternships] = useState<Internship[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedIndustry, setSelectedIndustry] = useState<string>("all")
  const [selectedLocationType, setSelectedLocationType] = useState<string>("all")
  const supabase = createClient()

  useEffect(() => {
    fetchInternships()
  }, [])

  useEffect(() => {
    filterInternships()
  }, [internships, searchTerm, selectedIndustry, selectedLocationType])

  const fetchInternships = async () => {
    try {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })

      if (error) throw error
      setInternships(data || [])
    } catch (error) {
      console.error("Error fetching internships:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterInternships = () => {
    let filtered = internships

    if (searchTerm) {
      filtered = filtered.filter(
        (internship) =>
          internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          internship.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          internship.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedIndustry !== "all") {
      filtered = filtered.filter((internship) => internship.industry === selectedIndustry)
    }

    if (selectedLocationType !== "all") {
      filtered = filtered.filter((internship) => internship.location_type === selectedLocationType)
    }

    setFilteredInternships(filtered)
  }

  const getUniqueIndustries = () => {
    const industries = internships.map((internship) => internship.industry).filter(Boolean)
    return [...new Set(industries)]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading internships...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Browse Internships</h1>
          <p className="text-purple-100 text-lg max-w-2xl mx-auto">
            Discover amazing internship opportunities from top companies
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8 bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search internships..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                />
              </div>
              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                <SelectTrigger className="bg-white/20 border-white/30 text-white">
                  <SelectValue placeholder="Industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Industries</SelectItem>
                  {getUniqueIndustries().map((industry) => (
                    <SelectItem key={industry} value={industry}>
                      {industry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedLocationType} onValueChange={setSelectedLocationType}>
                <SelectTrigger className="bg-white/20 border-white/30 text-white">
                  <SelectValue placeholder="Location Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-purple-100">
            Showing {filteredInternships.length} of {internships.length} internships
          </p>
        </div>

        {/* Internships Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInternships.map((internship) => (
            <Card
              key={internship.id}
              className="bg-white/10 border-white/20 backdrop-blur-sm hover:bg-white/15 transition-colors"
            >
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-100">
                    {internship.industry}
                  </Badge>
                  <Badge variant="outline" className="border-white/30 text-white">
                    {internship.location_type}
                  </Badge>
                </div>
                <CardTitle className="text-white text-xl">{internship.title}</CardTitle>
                <p className="text-purple-100 font-medium">{internship.company}</p>
              </CardHeader>
              <CardContent>
                <p className="text-purple-100 text-sm mb-4 line-clamp-3">{internship.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-purple-100 text-sm">
                    <MapPin className="w-4 h-4 mr-2" />
                    {internship.location}
                  </div>
                  <div className="flex items-center text-purple-100 text-sm">
                    <Clock className="w-4 h-4 mr-2" />
                    {internship.duration_months} months
                  </div>
                  <div className="flex items-center text-purple-100 text-sm">
                    <DollarSign className="w-4 h-4 mr-2" />${internship.stipend_amount?.toLocaleString() || "Unpaid"}
                  </div>
                  <div className="flex items-center text-purple-100 text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    Deadline: {formatDate(internship.application_deadline)}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-purple-100 text-sm font-medium mb-2">Required Skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {internship.skills_required?.slice(0, 3).map((skill, index) => (
                      <Badge key={index} variant="outline" className="border-white/30 text-white text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {internship.skills_required?.length > 3 && (
                      <Badge variant="outline" className="border-white/30 text-white text-xs">
                        +{internship.skills_required.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <Button className="w-full bg-white text-purple-700 hover:bg-purple-50">View Details</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredInternships.length === 0 && (
          <div className="text-center py-12">
            <p className="text-purple-100 text-lg mb-4">No internships found matching your criteria</p>
            <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent" asChild>
              <Link href="/form">Get Personalized Recommendations</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
