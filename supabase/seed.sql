-- Priority Acadamy - Sample Seed Data
-- Note: Marked explicitly as sample/demonstration data until official college datasets are synced.

INSERT INTO public.branches (code, name, slug, short_description, career_prospects, duration_years, icon_name, is_popular)
VALUES
  ('CSE', 'Computer Science Engineering', 'computer-science-engineering', 'Core software engineering, algorithms, distributed systems, cloud computing, and full-stack product development.', ARRAY['Software Engineer', 'Cloud Architect', 'Systems Engineer', 'Product Developer'], 4, 'Laptop', true),
  ('ISE', 'Information Science Engineering', 'information-science-engineering', 'Enterprise software, database architecture, cybersecurity, web technologies, and information systems.', ARRAY['Full Stack Developer', 'Information Security Analyst', 'Data Engineer', 'DevOps Engineer'], 4, 'Database', true),
  ('AIML', 'Artificial Intelligence and Machine Learning', 'artificial-intelligence-machine-learning', 'Deep learning, neural networks, natural language processing, computer vision, and intelligent automation.', ARRAY['ML Engineer', 'AI Research Engineer', 'Applied Scientist', 'NLP Engineer'], 4, 'BrainCircuit', true),
  ('ECE', 'Electronics and Communication Engineering', 'electronics-communication-engineering', 'VLSI design, embedded systems, semiconductor engineering, telecommunications, and IoT hardware.', ARRAY['VLSI Design Engineer', 'Embedded Systems Engineer', 'RF Engineer', 'IoT Architect'], 4, 'Cpu', true),
  ('EEE', 'Electrical and Electronics Engineering', 'electrical-electronics-engineering', 'Power systems, EV drivetrains, smart grids, control systems, and industrial automation.', ARRAY['EV Systems Engineer', 'Power Systems Engineer', 'Control Engineer', 'Automation Specialist'], 4, 'Zap', true),
  ('ME', 'Mechanical Engineering', 'mechanical-engineering', 'Thermal engineering, robotics, CAD/CAM design, aerospace manufacturing, and mechatronics.', ARRAY['Design Engineer', 'Robotics Engineer', 'Manufacturing Lead', 'Automotive R&D'], 4, 'Cog', true),
  ('CE', 'Civil Engineering', 'civil-engineering', 'Structural design, smart urban infrastructure, transportation planning, and sustainable construction.', ARRAY['Structural Engineer', 'Project Manager', 'Urban Infrastructure Planner', 'Geotechnical Engineer'], 4, 'Building2', true),
  ('DS', 'Data Science', 'data-science', 'Statistical modelling, big data pipelines, predictive analytics, and business intelligence platforms.', ARRAY['Data Scientist', 'Analytics Engineer', 'BI Architect', 'Quantitative Analyst'], 4, 'BarChart3', true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.counsellors (full_name, email, phone, specialization, is_active)
VALUES
  ('Ananya Deshmukh', 'ananya.d@priorityacadamybengaluru.in', '+91-80-4120-1101', 'Eligibility & Document Verification', true),
  ('Karthik Narayan', 'karthik.n@priorityacadamybengaluru.in', '+91-80-4120-1102', 'Direct Admissions & Out-of-State Admissions', true),
  ('Meera Krishnan', 'meera.k@priorityacadamybengaluru.in', '+91-80-4120-1103', 'CSE / AI-ML / Data Science Branch Advisory', true)
ON CONFLICT DO NOTHING;

INSERT INTO public.testimonials (student_name, college_name, branch_name, admission_pathway, batch_year, quote, rating, is_demo, is_published)
VALUES
  ('Aarav Sharma (Demo)', 'Bengaluru Institute of Technology', 'Computer Science Engineering', 'Direct Admission', '2025 Batch', 'Coming from Jaipur after Class 12 CBSE, my parents and I were unsure about Bengaluru admission timelines. Priority Acadamy helped us compare branch-wise fees and submit a direct enquiry cleanly.', 5, true, true),
  ('Sneha Gowda (Demo)', 'Mysuru Road Engineering College', 'Artificial Intelligence and Machine Learning', 'Direct Admission', '2025 Batch', 'Priority Acadamy helped us verify PCM eligibility, understand branch-wise annual tuition ranges, and prepare all documents on time.', 5, true, true),
  ('Rohan Kulkarni (Demo)', 'Basavanagudi Engineering Campus', 'Electronics and Communication Engineering', 'Direct Admission', '2024 Batch', 'Having transparent fee breakdowns and hostel details for outstation students saved us weeks of calls and campus visits.', 5, true, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.site_content (key, title, subtitle, content, is_active)
VALUES
  (
    'hero_banner',
    'Find Your Dream Engineering College in Bengaluru',
    'Your complete guide to engineering admissions in Bengaluru. Explore colleges, compare courses and take the next step towards your engineering career.',
    '{"badge": "2026-27 Engineering Admissions Open", "announcement": "Indicative data displayed during platform setup. Verify official college notifications before final decisions."}'::jsonb,
    true
  ),
  (
    'admission_notice',
    'Engineering Admissions Advisory',
    'Transparent counselling for 2nd PUC & Class 12 students across India',
    '{"mq_note": "Admissions are subject to institutional eligibility, VTU/university norms, and seat availability."}'::jsonb,
    true
  )
ON CONFLICT (key) DO NOTHING;
