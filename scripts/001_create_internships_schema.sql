-- Create internships table
CREATE TABLE IF NOT EXISTS public.internships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT[],
  skills_required TEXT[],
  location TEXT NOT NULL,
  location_type TEXT CHECK (location_type IN ('remote', 'hybrid', 'onsite')) DEFAULT 'onsite',
  industry TEXT NOT NULL,
  duration_months INTEGER DEFAULT 3,
  stipend_amount INTEGER,
  application_deadline DATE,
  start_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create candidate profiles table
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  education_level TEXT CHECK (education_level IN ('high_school', 'bachelors', 'masters', 'phd')) NOT NULL,
  field_of_study TEXT NOT NULL,
  graduation_year INTEGER,
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  preferred_locations TEXT[] DEFAULT '{}',
  preferred_location_type TEXT CHECK (preferred_location_type IN ('remote', 'hybrid', 'onsite', 'any')) DEFAULT 'any',
  preferred_industries TEXT[] DEFAULT '{}',
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
  resume_url TEXT,
  portfolio_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create recommendations table
CREATE TABLE IF NOT EXISTS public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_profile_id UUID REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
  internship_id UUID REFERENCES public.internships(id) ON DELETE CASCADE,
  match_score DECIMAL(3,2) CHECK (match_score >= 0 AND match_score <= 1),
  matching_factors JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(candidate_profile_id, internship_id)
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_profile_id UUID REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
  recommendation_id UUID REFERENCES public.recommendations(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback_text TEXT,
  is_helpful BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies for internships (public read access)
CREATE POLICY "internships_select_all" ON public.internships FOR SELECT USING (true);

-- RLS Policies for candidate_profiles (users can only access their own)
CREATE POLICY "candidate_profiles_select_own" ON public.candidate_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "candidate_profiles_insert_own" ON public.candidate_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "candidate_profiles_update_own" ON public.candidate_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "candidate_profiles_delete_own" ON public.candidate_profiles FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for recommendations (users can only access their own)
CREATE POLICY "recommendations_select_own" ON public.recommendations 
FOR SELECT USING (
  candidate_profile_id IN (
    SELECT id FROM public.candidate_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "recommendations_insert_own" ON public.recommendations 
FOR INSERT WITH CHECK (
  candidate_profile_id IN (
    SELECT id FROM public.candidate_profiles WHERE user_id = auth.uid()
  )
);

-- RLS Policies for feedback (users can only access their own)
CREATE POLICY "feedback_select_own" ON public.feedback 
FOR SELECT USING (
  candidate_profile_id IN (
    SELECT id FROM public.candidate_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "feedback_insert_own" ON public.feedback 
FOR INSERT WITH CHECK (
  candidate_profile_id IN (
    SELECT id FROM public.candidate_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "feedback_update_own" ON public.feedback 
FOR UPDATE USING (
  candidate_profile_id IN (
    SELECT id FROM public.candidate_profiles WHERE user_id = auth.uid()
  )
);
