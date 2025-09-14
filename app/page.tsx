"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Users, Target, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"
import { LanguageSwitcher } from "@/components/language-switcher"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"

export default function HomePage() {
  const { t } = useLanguage()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32 border border-white/20 rounded-lg rotate-12"></div>
        <div className="absolute top-40 right-20 w-24 h-24 border border-white/20 rounded-lg -rotate-12"></div>
        <div className="absolute bottom-40 left-20 w-40 h-40 border border-white/20 rounded-lg rotate-45"></div>
        <div className="absolute bottom-20 right-10 w-28 h-28 border border-white/20 rounded-lg -rotate-45"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          <span className="text-white font-semibold text-lg">InternMatch</span>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          <Link href={user ? "/dashboard" : "/auth/login"} className="text-white/80 hover:text-white transition-colors">
            {t("nav.dashboard")}
          </Link>
          <Link href="/internships" className="text-white/80 hover:text-white transition-colors">
            {t("nav.browse")}
          </Link>
          <Link href={user ? "/form" : "/auth/signup"} className="text-white/80 hover:text-white transition-colors">
            {t("nav.recommendations")}
          </Link>
          <Link href={user ? "/profile" : "/auth/login"} className="text-white/80 hover:text-white transition-colors">
            {t("nav.profile")}
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {loading ? (
            <Button variant="secondary" size="sm" disabled>
              Loading...
            </Button>
          ) : user ? (
            <div className="flex items-center gap-2">
              <span className="text-white/80 text-sm">Welcome, {user.email}</span>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              >
                <Link href="/auth/login">Login</Link>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/auth/signup">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/10 text-white border border-white/20">
              <Target className="w-4 h-4 mr-2" />
              {t("landing.aiPoweredMatching")}
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 text-balance">
            {t("landing.heroTitle")}
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-200">
              {t("landing.heroSubtitle")}
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-purple-100 mb-8 max-w-3xl mx-auto text-pretty">
            {t("landing.heroDescription")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              asChild
              size="lg"
              className="bg-white text-purple-700 hover:bg-purple-50 px-8 py-3 text-lg font-semibold"
            >
              <Link href={user ? "/form" : "/auth/signup"}>
                {t("landing.getStarted")}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/30 text-white hover:bg-white/10 px-8 py-3 text-lg bg-transparent"
              asChild
            >
              <Link href="/internships">{t("landing.viewInternships")}</Link>
            </Button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-16 max-w-4xl mx-auto">
          <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-white font-semibold mb-2">{t("landing.smartMatching")}</h3>
            <p className="text-purple-100 text-sm">{t("landing.smartMatchingDesc")}</p>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Target className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-white font-semibold mb-2">{t("landing.topCompanies")}</h3>
            <p className="text-purple-100 text-sm">{t("landing.topCompaniesDesc")}</p>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur-sm p-6 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-white font-semibold mb-2">{t("landing.successRate")}</h3>
            <p className="text-purple-100 text-sm">{t("landing.successRateDesc")}</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
