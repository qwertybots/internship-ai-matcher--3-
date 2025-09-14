export const dynamic = "force-dynamic";
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Target, Users, TrendingUp, LogOut } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          <span className="text-white font-semibold text-lg">InternMatch</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/80 text-sm">Welcome, {data.user.email}</span>
          <form action="/auth/logout" method="post">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </form>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">Your Dashboard</h1>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Profile Completion</h3>
                <Users className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-2">75%</div>
              <p className="text-purple-100 text-sm">Complete your profile to get better matches</p>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Applications</h3>
                <Target className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-2">12</div>
              <p className="text-purple-100 text-sm">Active applications in progress</p>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold">Match Score</h3>
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-2">8.7/10</div>
              <p className="text-purple-100 text-sm">Average compatibility with internships</p>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6">
              <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button asChild className="w-full bg-white text-purple-700 hover:bg-purple-50">
                  <Link href="/form">Find New Internships</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-white/30 text-white hover:bg-white/10 bg-transparent"
                >
                  <Link href="/results">View Recommendations</Link>
                </Button>
              </div>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6">
              <h3 className="text-white font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-purple-100">Applied to Google Internship</span>
                  <span className="text-white/60">2 days ago</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-purple-100">Updated profile skills</span>
                  <span className="text-white/60">1 week ago</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-purple-100">Received 5 new matches</span>
                  <span className="text-white/60">1 week ago</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
