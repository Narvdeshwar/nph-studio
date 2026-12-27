'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

export interface Translations {
  nav: {
    work: string;
    services: string;
    process: string;
    team: string;
    home: string;
    contact: string;
    letsTalk: string;
    navigation: string;
    startProject: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    titleLine3: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    pill1: string;
    pill2: string;
    pill3: string;
  };
  proof: {
    heading: string;
    subheading: string;
    clients: { name: string; category: string; metric: string }[];
  };
  services: {
    eyebrow: string;
    heading1: string;
    heading2: string;
    subheading: string;
    startBtn: string;
    pillars: {
      num: string;
      title: string;
      subtitle: string;
      timeline: string;
      desc: string;
      deliverables: string[];
      image: string;
      serviceKey: string;
    }[];
  };
  bento: {
    eyebrow: string;
    heading1: string;
    heading2: string;
    card1Title: string;
    card1Desc: string;
    card1Badges: string[];
    card2Title: string;
    card2Desc: string;
    card2Badge: string;
    card3Title: string;
    card3Desc: string;
    card3Badge: string;
    card4Title: string;
    card4Desc: string;
    card4Badges: string[];
  };
  tech: {
    eyebrow: string;
  };
  process: {
    title1: string;
    title2: string;
    subtitle: string;
    steps: { num: string; title: string; desc: string }[];
  };
  testimonials: {
    eyebrow: string;
    heading1: string;
    heading2: string;
    items: { quote: string; name: string; role: string; company: string }[];
  };
  cta: {
    badge: string;
    heading1: string;
    heading2: string;
    desc: string;
    startBtn: string;
    whatsappBtn: string;
    g1: string;
    g2: string;
    g3: string;
    g4: string;
  };
  footer: {
    heading1: string;
    heading2: string;
    heading3: string;
    navTitle: string;
    labLabel: string;
    socialTitle: string;
    emailUs: string;
    twitter: string;
    linkedin: string;
    github: string;
    localTime: string;
  };
  whatsapp: {
    title: string;
    subtitle: string;
    label: string;
    placeholder: string;
    send: string;
  };
  workPreview: {
    eyebrow: string;
    heading1: string;
    heading2: string;
    spotlight: string;
    grid: string;
    allBtn: string;
    launchBtn: string;
    specsBtn: string;
    stackLabel: string;
    liveBadge: string;
    specsImpactBtn: string;
    filters: {
      all: string;
      ai: string;
      saas: string;
      web: string;
    };
    modalChallenge: string;
    modalSolution: string;
    modalFeatures: string;
    modalOutcomes: string;
    modalLaunchLive: string;
    projects: Record<string, {
      name: string;
      category: string;
      tagline: string;
      problem: string;
      solution: string;
      metrics: { label: string; value: string }[];
      features: string[];
      results: string[];
    }>;
  };
  inquiry: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    serviceLabel: string;
    serviceOptions: { value: string; label: string }[];
    budgetLabel: string;
    budgetPlaceholder: string;
    budgetOptions: { value: string; label: string }[];
    timelineLabel: string;
    timelinePlaceholder: string;
    timelineOptions: { value: string; label: string }[];
    detailsLabel: string;
    detailsPlaceholder: string;
    submitBtn: string;
    errorSubmit: string;
    errorCatch: string;
    successTitle: string;
    successMessage: string;
    doneBtn: string;
  };
  servicesPage: {
    headerTitle1: string;
    headerTitle2: string;
    headerSubtitle: string;
    stickyEyebrow: string;
    stickyTitle1: string;
    stickyTitle2: string;
    stickySubtitle: string;
    popularBadge: string;
    timelineLabel: string;
    startingAtLabel: string;
    whatsIncluded: string;
    ctaBtn: string;
    items: {
      title: string;
      subtitle: string;
      description: string;
      timeline: string;
      startingAt: string;
      features: string[];
      popular?: boolean;
    }[];
  };
  processPage: {
    title1: string;
    title2: string;
    subtitle: string;
  };
  teamPage: {
    headerTitle1: string;
    headerTitle2: string;
    headerSubtitle: string;
    viewLinkedin: string;
    members: {
      name: string;
      role: string;
      bio: string;
    }[];
  };
  contactPage: {
    headerTitle1: string;
    headerTitle2: string;
    headerSubtitle: string;
    leftTitle: string;
    leftTitleHighlight: string;
    leftSubtitle: string;
    bookCall: string;
    bookCallSub: string;
    whatsappTitle: string;
    whatsappSub: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    budgetLabel: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    submitBtn: string;
    submitting: string;
    successTitle: string;
    successMessage: string;
  };
  workShowcase: {
    projPrefix: string;
    challengeLabel: string;
    solutionLabel: string;
    stackLabel: string;
    visitLive: string;
    fullCaseStudy: string;
    prevLabel: string;
    nextLabel: string;
    liveBadge: string;
    fallbackSubtitle: string;
    fallbackOutcome: string;
    clientOutcomeFallback: string;
    inspectLive: string;
    browseAll: string;
    ofSelected: string;
    studies: Record<string, {
      title: string;
      category: string;
      overview: string;
      problem: string;
      solution: string;
      clientOutcome: string;
      metrics: { label: string; value: string }[];
    }>;
  };
}

const DICTIONARY: Record<Language, Translations> = {
  en: {
    nav: {
      work: 'Work',
      services: 'Services',
      process: 'Process',
      team: 'Team',
      home: 'Home',
      contact: 'Contact',
      letsTalk: "Let's Talk",
      navigation: 'Navigation',
      startProject: 'Start a Project',
    },
    hero: {
      badge: 'Web Apps • SaaS MVPs • Applied AI & RAG',
      titleLine1: 'We Engineer',
      titleLine2: 'High-Performance',
      titleLine3: 'Web Apps & AI.',
      subtitle:
        'A founder-led digital engineering studio designing and building production-ready software in weeks, not quarters.',
      ctaPrimary: 'Start Your Project →',
      ctaSecondary: 'Explore Client Work',
      pill1: '3–5 Week Sprints',
      pill2: '100% Code & IP Ownership',
      pill3: 'Senior Founder-Led',
    },
    proof: {
      heading: 'Trusted By Fast-Growing Startups & Regional Leaders',
      subheading: 'Proven Production Outcomes',
      clients: [
        { name: 'Care Well Health', category: 'Healthcare Platform', metric: '< 1s Load Time' },
        { name: 'SSS Education', category: 'EdTech Streaming', metric: '1000+ Students' },
        { name: 'AIBulletin', category: 'AI Intelligence', metric: '71K+ Impressions' },
        { name: 'JSpark AI', category: 'Generative AI SaaS', metric: 'Enterprise LLM' },
      ],
    },
    services: {
      eyebrow: 'Core Offerings',
      heading1: 'What We',
      heading2: 'Engineer & Ship.',
      subheading: 'Transparent sprint packages designed for venture-backed startups and growing businesses.',
      startBtn: 'Start This Project',
      pillars: [
        {
          num: '01',
          title: 'Full-Stack Web & SaaS MVPs',
          subtitle: 'Turnkey Product Engineering',
          timeline: '4–6 Weeks',
          desc: 'Complete product engineering from database schema to cloud deployment. We build scalable Next.js architectures with secure auth, payment gateways, and custom admin portals.',
          deliverables: [
            'Next.js App Router & Server Actions',
            'PostgreSQL / Supabase Architecture',
            'RBAC Auth & Session Security',
            'Payment & Subscription Integration',
            'Custom Admin Dashboard',
          ],
          image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Full-Stack MVP',
        },
        {
          num: '02',
          title: 'Applied AI & Custom RAG Pipelines',
          subtitle: 'Enterprise Knowledge Retrieval',
          timeline: '3–5 Weeks',
          desc: 'Empower your application with context-aware AI. We engineer custom vector retrieval pipelines, semantic search, and autonomous LLM agents that query your private knowledge base.',
          deliverables: [
            'Vector Database Setup (pgvector / Pinecone)',
            'Custom Chunking & RAG Retrieval',
            'Private Knowledge Base Connectors',
            'Sub-Second Streaming Latency',
            'Cost & Rate-Limit Controls',
          ],
          image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'AI / RAG Integration',
        },
        {
          num: '03',
          title: 'High-Impact Digital Presence & UI/UX',
          subtitle: 'Brand & Conversion Engine',
          timeline: '1–2 Weeks',
          desc: 'Bespoke, cinematic marketing websites designed to convert cold visitors into high-ticket inbound clients. Built with fluid Framer Motion animations and 100/100 Core Web Vitals.',
          deliverables: [
            'Custom UI/UX & Art Direction',
            'Framer Motion Fluid Interactions',
            '100/100 Core Web Vitals Optimization',
            'Technical SEO & Schema Markup',
            'Lead Capture & Telemetry',
          ],
          image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Landing Page',
        },
        {
          num: '04',
          title: 'Dedicated Engineering Squad',
          subtitle: 'Fractional Senior Product Team',
          timeline: 'Monthly Sprints',
          desc: 'A dedicated senior engineering team plugged into your company. Continuous feature shipping, architecture scaling, performance tuning, and on-call reliability.',
          deliverables: [
            'Dedicated Senior Engineers Only',
            'Weekly Live Sprint Demos & Deploys',
            'Direct Slack / WhatsApp Channel',
            'Architecture & Code Reviews',
            'Priority Bug Fixes & SLAs',
          ],
          image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Custom Development',
        },
      ],
    },
    bento: {
      eyebrow: 'The Agency Advantage',
      heading1: 'Engineered For Speed, Scale',
      heading2: '& Zero Technical Debt.',
      card1Title: 'Senior & Founder-Led Execution',
      card1Desc:
        'Direct collaboration with technical directors who architect and write your code. Zero junior handoffs, no account-manager telephone games, and direct access on a dedicated Slack or WhatsApp channel.',
      card1Badges: ['Direct Architect Access', 'Daily Async Updates', 'Zero Outsourcing'],
      card2Title: 'Launch in 3–5 Weeks',
      card2Desc:
        'Structured 2-week sprint cycles with live staging deployments every 7 days. You test running production software from week one.',
      card2Badge: '⚡ Weekly Staging Demos',
      card3Title: '100% IP & Code Ownership',
      card3Desc:
        'You own every line of code, database schema, and asset from day one. Clean GitHub repositories, complete documentation, zero platform lock-in.',
      card3Badge: '🔒 Clean GitHub Transfer',
      card4Title: 'Applied AI & Enterprise RAG Pipelines',
      card4Desc:
        "We don't just wrap basic API prompts. We engineer custom vector retrieval pipelines (pgvector, Pinecone), semantic search, and autonomous agents grounded in your private enterprise data.",
      card4Badges: ['Vector Retrieval', 'Private Data Grounding', 'Sub-Second Streaming'],
    },
    tech: {
      eyebrow: 'Our Tech Stack',
    },
    process: {
      title1: 'The',
      title2: 'Process',
      subtitle: 'Predictable, transparent, and built for speed.',
      steps: [
        {
          num: '01',
          title: 'Discovery & Architecture',
          desc: 'We map out your business objectives, system architecture, database schema, and fixed milestones before writing a line of code.',
        },
        {
          num: '02',
          title: 'Fixed Scope & Timeline',
          desc: 'No ambiguous hourly billing. You receive an all-inclusive sprint proposal, fixed timeline, and guaranteed scope.',
        },
        {
          num: '03',
          title: 'Rapid Sprints & Staging',
          desc: 'Weekly live staging deployments with continuous feedback loops. You see your actual software running in production from week one.',
        },
        {
          num: '04',
          title: 'Launch, Handover & SLA',
          desc: 'Full code and IP transfer, automated CI/CD setup, monitoring configuration, and post-launch maintenance warranty.',
        },
      ],
    },
    testimonials: {
      eyebrow: 'Client Feedback',
      heading1: "Don't Just Take",
      heading2: 'Our Word For It.',
      items: [
        {
          quote:
            'NPH Studio took our product from concept wireframes to a live, revenue-generating MVP in 4 weeks. Their technical rigor with Next.js and Supabase allowed us to onboard our first 500 paid users without a single infrastructure hiccup.',
          name: 'Sachin',
          role: 'Founder & Lead Educator',
          company: 'SSS Online Academy',
        },
        {
          quote:
            'We needed our emergency patient services and hospital department directory digitized fast. NPH Studio delivered an ultra-responsive, accessible platform with sub-second page loads that streamlined our patient communication.',
          name: 'Chandreswar',
          role: 'Director of Operations',
          company: 'Care Well Hospital',
        },
        {
          quote:
            'Their RAG and automated AI pipeline processing saved our editorial desk over 20 hours a week. NPH Studio operates as a true technical partner, not just a dev shop.',
          name: 'Harsh',
          role: 'Head of Product',
          company: 'AIBulletin Media',
        },
      ],
    },
    cta: {
      badge: 'Now Booking Q1/Q2 Sprint Cycles',
      heading1: 'Ready To Ship Your',
      heading2: 'Next Digital Advantage?',
      desc: 'We take on a limited number of clients per sprint to guarantee senior technical attention, weekly live staging demos, and rapid turnaround.',
      startBtn: 'Start Your Project',
      whatsappBtn: 'Chat on WhatsApp',
      g1: 'Response < 4 Hours',
      g2: '3–5 Week Launch',
      g3: '100% Code Ownership',
      g4: 'NDA Upon Request',
    },
    footer: {
      heading1: "Let's Build",
      heading2: 'Something',
      heading3: 'Epic.',
      navTitle: 'Navigation',
      labLabel: 'Lab (R&D)',
      socialTitle: 'Socials & Contact',
      emailUs: 'Email Us',
      twitter: 'Twitter (X)',
      linkedin: 'LinkedIn',
      github: 'GitHub (OS)',
      localTime: 'Local Time',
    },
    whatsapp: {
      title: 'Chat with NPH Studio',
      subtitle: 'We typically reply in a few minutes.',
      label: 'Your Query',
      placeholder: "Hi, I'm looking to build a...",
      send: 'Send Message',
    },
    workPreview: {
      eyebrow: 'Production Case Studies',
      heading1: 'Selected',
      heading2: 'Works.',
      spotlight: 'Spotlight',
      grid: 'Grid',
      allBtn: 'All Projects',
      launchBtn: 'Launch Live Site',
      specsBtn: 'Case Study Specs',
      stackLabel: 'Stack:',
      liveBadge: 'Live',
      specsImpactBtn: 'Specs & Impact',
      filters: {
        all: 'All Works',
        ai: 'AI & Research',
        saas: 'Full-Stack SaaS',
        web: 'Web & E-Commerce',
      },
      modalChallenge: 'The Challenge:',
      modalSolution: 'Our Engineering Solution:',
      modalFeatures: 'Engineered Features:',
      modalOutcomes: 'Key Outcomes:',
      modalLaunchLive: 'Launch Live',
      projects: {
        'care-well': {
          name: 'Care Well Hospital',
          category: 'Healthcare Platform',
          tagline: 'Modern emergency healthcare portal with 24/7 care access and PMJAY Ayushman scheme integration.',
          problem: 'The hospital needed an ultra-reliable, high-accessibility web platform to connect critical trauma patients with 24/7 emergency lines, doctor schedules, and government schemes.',
          solution: 'Engineered a sub-second Next.js SSR architecture with high-accessibility emergency UI, doctor directories, and instant appointment routing.',
          metrics: [
            { label: 'Page Load', value: '< 1.0s' },
            { label: 'Uptime', value: '99.9%' },
            { label: 'Accessibility', value: '100 / 100' },
          ],
          features: ['24/7 Trauma Emergency Hotline', 'Department & Specialist Directory', 'Government Health Scheme Integration'],
          results: [
            'Digitized emergency contact access for thousands of regional patients.',
            'Achieved a perfect 100/100 Lighthouse accessibility rating across mobile and desktop.',
          ],
        },
        'aibulletin': {
          name: 'AIBulletin',
          category: 'AI News & Intelligence Engine',
          tagline: 'High-throughput AI news aggregation engine processing 100s of research feeds.',
          problem: 'Tech founders needed a signal-dense, noise-free source for AI research and startup updates without generic tech news clutter.',
          solution: 'Architected an automated RSS parsing pipeline with Supabase vector storage and Next.js static generation for sub-50ms page transitions.',
          metrics: [
            { label: 'Search Impressions', value: '71.7K' },
            { label: 'Active Users', value: '1.2K' },
            { label: 'Google Rank', value: 'Avg 9.2' },
          ],
          features: ['Automated Research Aggregator', 'Semantic Tagging & Filtering', 'Zero-Latency Static Generation'],
          results: [
            'Ranked organically on Google Search with over 71.7K search impressions.',
            'Grew to 1,200+ monthly active developers and founders with high recurring retention.',
          ],
        },
        'edtech': {
          name: 'SSS Online Academy',
          category: 'EdTech Streaming Platform',
          tagline: 'High-concurrency video learning LMS replacing legacy slow course software.',
          problem: 'Client faced high platform subscription fees and laggy video playback on legacy platforms (Teachable/Kajabi), increasing student drop-off.',
          solution: 'Engineered a bespoke video learning platform using Next.js, Mux Video streaming, and Stripe integration with sub-second lesson load times.',
          metrics: [
            { label: 'Enrolled Students', value: '1,000+' },
            { label: 'Video Playback', value: '< 250ms' },
            { label: 'Platform Fee Cut', value: '0% Rev-Share' },
          ],
          features: ['Adaptive Bitrate Video Streaming', 'Student Telemetry & Progress Engine', 'Automated Certificate Generation'],
          results: [
            'Eliminated monthly platform subscription fees, saving thousands of dollars annually.',
            'Sub-second video playback reduced lesson abandonment by over 40%.',
          ],
        },
        'jspark-ai': {
          name: 'JSpark AI',
          category: 'Generative AI Platform',
          tagline: 'Autonomous AI workflow automation and multimodal prompt synthesis.',
          problem: 'Enterprise teams needed automated AI workflows connected directly to their private data lakes without security risks or model hallucination.',
          solution: 'Designed and shipped a low-latency enterprise RAG platform with isolated vector clusters, structured JSON outputs, and guardrails.',
          metrics: [
            { label: 'Vector Indexing', value: '100k chunks' },
            { label: 'Response Latency', value: '380 ms' },
            { label: 'Accuracy Score', value: '99.4%' },
          ],
          features: ['Private Document Vectorization', 'Multi-Model Routing & Fallbacks', 'Enterprise Role-Based Access Control'],
          results: [
            'Cut enterprise document search and synthesis time from hours to seconds.',
            'Zero hallucinations via strict reciprocal rank fusion (RRF) retrieval.',
          ],
        },
        'jspark-prime': {
          name: 'JSpark Prime',
          category: 'B2B Analytics & SaaS',
          tagline: 'High-density mission-critical data visualization and B2B workflow intelligence.',
          problem: 'B2B executives struggled with fragmented data across multiple SaaS tools and lacked real-time visibility into operational bottlenecks.',
          solution: 'Built a centralized analytics dashboard with high-density interactive charts, live WebSockets streaming, and automated executive reports.',
          metrics: [
            { label: 'Stream Latency', value: '< 50 ms' },
            { label: 'Data Points', value: '1M+ / sec' },
            { label: 'Security', value: 'SOC 2 Ready' },
          ],
          features: ['Real-Time WebSocket Ingestion', 'Interactive KPI Explorers', 'Automated Daily Slack/Email Digests'],
          results: [
            'Unified 8 fragmented enterprise data sources into a single responsive pane of glass.',
            'Achieved sub-50ms data refresh rates under peak enterprise query loads.',
          ],
        },
        'ssslux': {
          name: 'SSSLux Luxury',
          category: 'Luxury E-Commerce & 3D',
          tagline: 'Immersive luxury shopping experience with interactive 3D product previews.',
          problem: 'High-end luxury brands struggle to convey tactile craftsmanship through flat 2D photography, leading to buyer hesitation.',
          solution: 'Created a bespoke headless commerce storefront with interactive 3D product inspection in Three.js and lightning-fast Shopify checkout.',
          metrics: [
            { label: '3D Configurator', value: '60 FPS' },
            { label: 'Checkout Hops', value: '1-Click' },
            { label: 'Mobile Optimized', value: '100%' },
          ],
          features: ['Interactive 3D Material Inspector', 'Headless Cart & Fast Checkout', 'Cinematic Fluid Page Transitions'],
          results: [
            'Increased user time-on-page by 3.2x through interactive 3D product engagement.',
            'Eliminated checkout friction with headless Shopify Storefront API integration.',
          ],
        },
      },
    },
    inquiry: {
      title: 'Get an Estimate',
      subtitle: "Tell us about your project and we'll get back to you with a timeline and quote.",
      nameLabel: 'Name',
      namePlaceholder: 'Jane Doe',
      emailLabel: 'Email Address',
      emailPlaceholder: 'jane@example.com',
      phoneLabel: 'Phone / WhatsApp',
      phonePlaceholder: '+91 98765 43210',
      serviceLabel: 'Service Needed',
      serviceOptions: [
        { value: 'Landing Page', label: 'Landing Page' },
        { value: 'Full-Stack MVP', label: 'Full-Stack MVP' },
        { value: 'AI / RAG Integration', label: 'AI / RAG Integration' },
        { value: 'Custom Development', label: 'Custom Development' },
        { value: 'High-Impact Web Presence', label: 'High-Impact Web Presence' },
        { value: 'Full-Stack MVP Sprint', label: 'Full-Stack MVP Sprint' },
        { value: 'Dedicated Engineering Squad', label: 'Dedicated Engineering Squad' },
      ],
      budgetLabel: 'Estimated Budget',
      budgetPlaceholder: 'Select Budget...',
      budgetOptions: [
        { value: '₹20K - ₹50K', label: '₹20K - ₹50K' },
        { value: '₹50K - ₹1.5L', label: '₹50K - ₹1.5L' },
        { value: '₹1.5L - ₹5L', label: '₹1.5L - ₹5L' },
        { value: '₹5L+', label: '₹5L+' },
      ],
      timelineLabel: 'Timeline',
      timelinePlaceholder: 'Select Timeline...',
      timelineOptions: [
        { value: 'ASAP (Rush)', label: 'ASAP (Rush)' },
        { value: '1-3 Weeks', label: '1-3 Weeks' },
        { value: '1-2 Months', label: '1-2 Months' },
        { value: 'Flexible', label: 'Flexible' },
      ],
      detailsLabel: 'Project Description (Optional)',
      detailsPlaceholder: 'Briefly describe your goals...',
      submitBtn: 'Request Estimate',
      errorSubmit: 'Failed to submit form.',
      errorCatch: 'Something went wrong. Please try again or message us on WhatsApp.',
      successTitle: 'Estimate Requested',
      successMessage: "We've received your inquiry and will be in touch within 24 hours to discuss the details.",
      doneBtn: 'Close Window',
    },
    servicesPage: {
      headerTitle1: 'Engineering',
      headerTitle2: 'Capabilities',
      headerSubtitle: 'Transparent pricing for full-stack product development. No hidden fees.',
      stickyEyebrow: 'Our Services',
      stickyTitle1: 'What We',
      stickyTitle2: 'Do Best.',
      stickySubtitle: 'We specialize in building premium digital products that stand out. From high-converting landing pages to robust full-stack SaaS platforms.',
      popularBadge: 'Most Popular',
      timelineLabel: 'Timeline',
      startingAtLabel: 'Starting At',
      whatsIncluded: "What's Included",
      ctaBtn: 'Start Project',
      items: [
        {
          title: 'High-Impact Web Presence',
          subtitle: 'Brand & Conversion Engine',
          description: 'Bespoke, cinematic marketing websites designed to convert cold visitors into high-ticket inbound clients. Built with Next.js, Framer Motion, and technical SEO baked in.',
          timeline: '1–2 weeks',
          startingAt: 'Starting at ₹25,000',
          popular: false,
          features: [
            'Custom UI/UX & Art Direction',
            'Framer Motion Fluid Interactions',
            '100/100 Core Web Vitals Optimization',
            'Technical SEO & JSON-LD Structured Data',
            'Analytics & Lead Capture Integration',
            'Full Codebase Ownership & IP Transfer',
          ],
        },
        {
          title: 'Full-Stack MVP Sprint',
          subtitle: 'Turnkey Product Launch',
          description: 'From wireframes to live users. We engineer production-grade web applications with scalable databases, role-based auth, payment gateways, and custom admin portals.',
          timeline: '4–6 weeks',
          startingAt: 'Starting at ₹1,50,000',
          popular: true,
          features: [
            'Next.js App Router & Server Actions',
            'PostgreSQL / Supabase Data Architecture',
            'Secure Auth & RBAC Permissions',
            'Stripe / Razorpay Payment Integration',
            'Custom Admin Management Portal',
            'Automated CI/CD & Cloud Deployment',
          ],
        },
        {
          title: 'AI / RAG Integration',
          subtitle: 'Intelligent Automation & Retrieval',
          description: 'Empower your application with intelligent context-aware AI. We engineer custom vector retrieval pipelines, semantic search, and autonomous LLM agents that query your private knowledge.',
          timeline: '3–5 weeks',
          startingAt: 'Starting at ₹1,00,000',
          popular: false,
          features: [
            'Vector Database Setup (pgvector / Pinecone)',
            'Custom Chunking & RAG Retrieval Pipelines',
            'Private Knowledge Base Connectors',
            'Latency-Optimized Stream Responses',
            'Guardrails, Cost & Rate Limit Controls',
            'Post-Launch Tuning & Evaluation',
          ],
        },
        {
          title: 'Dedicated Engineering Squad',
          subtitle: 'Monthly Product Retainer',
          description: 'A dedicated senior engineering team plugged into your company. Continuous feature shipping, architecture scaling, performance tuning, and on-call reliability.',
          timeline: 'Ongoing / Monthly Sprints',
          startingAt: 'Custom / Monthly',
          popular: false,
          features: [
            'Dedicated Full-Stack & Systems Engineers',
            'Weekly Live Sprint Demo & Deployments',
            'Direct Slack / WhatsApp Executive Channel',
            'Architecture Advisory & Code Reviews',
            'Priority Bug Fixing & SLAs',
            'Flexible Resource Allocation',
          ],
        },
      ],
    },
    processPage: {
      title1: 'How We',
      title2: 'Build It',
      subtitle: 'Zero guesswork. Total transparency. Our proven 4-step framework.',
    },
    teamPage: {
      headerTitle1: 'The',
      headerTitle2: 'Engineers',
      headerSubtitle: 'A highly specialized, full-stack team building products that scale.',
      viewLinkedin: 'View LinkedIn',
      members: [
        {
          name: 'Narvdeshwar',
          role: 'Founder & Technical Director',
          bio: 'Leads engineering strategy, high-scale architecture, and AI/RAG system design. Ensures every client platform meets enterprise-grade performance, security, and uptime standards.',
        },
        {
          name: 'Harsh',
          role: 'Lead Systems & Cloud Architect',
          bio: 'Specializes in high-throughput backend services, PostgreSQL database modeling, and cloud infrastructure. Ensures fast, secure, and cost-efficient client architectures.',
        },
        {
          name: 'Priyanka',
          role: 'Client Partner & Product Manager',
          bio: 'Your direct agency point of contact. Coordinates sprint roadmaps, manages client communications, translates business milestones into technical deliverables, and ensures on-time launches.',
        },
      ],
    },
    contactPage: {
      headerTitle1: 'Start A',
      headerTitle2: 'Project',
      headerSubtitle: "Ready to ship? Let's build something extraordinary.",
      leftTitle: "Let's Build",
      leftTitleHighlight: 'Something Great.',
      leftSubtitle: 'Have an ambitious product in mind? Reach out via the form or connect directly with our engineering lead.',
      bookCall: 'Book a Discovery Call',
      bookCallSub: '15-min technical scoping',
      whatsappTitle: 'Chat on WhatsApp',
      whatsappSub: 'Instant founder response',
      nameLabel: 'Your Name *',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Email Address *',
      emailPlaceholder: 'alex@company.com',
      phoneLabel: 'Mobile Number',
      phonePlaceholder: '+91 81783...',
      budgetLabel: 'Project Budget *',
      detailsLabel: 'Project Details *',
      detailsPlaceholder: 'Tell us about your timeline, goals, and what you are building...',
      submitBtn: 'Submit Query',
      submitting: 'Submitting...',
      successTitle: 'Message Received!',
      successMessage: 'Thank you for reaching out. Our engineering lead will review your project details and get back to you within 24 hours.',
    },
    workShowcase: {
      projPrefix: 'PROJ',
      challengeLabel: 'The Challenge:',
      solutionLabel: 'Our Engineering Solution:',
      stackLabel: 'Stack:',
      visitLive: 'Visit Live Platform',
      fullCaseStudy: 'Full Case Study',
      prevLabel: 'Previous project',
      nextLabel: 'Next project',
      liveBadge: 'LIVE',
      fallbackSubtitle: 'Digital Product Architecture',
      fallbackOutcome: 'Engineered for sub-second response times',
      clientOutcomeFallback: 'Client Outcome: Sub-second Page Load',
      inspectLive: 'Inspect Live',
      browseAll: 'Browse All Production Engagements',
      ofSelected: 'Selected',
      studies: {
        'care-well-hospital': {
          title: 'Care Well Hospital',
          category: 'Healthcare Platform',
          overview: 'Modern emergency healthcare platform with 24/7 care access and PMJAY integration.',
          problem: 'The super speciality hospital needed an ultra-reliable digital presence to connect critical trauma patients with 24/7 emergency lines and government health schemes.',
          solution: 'Engineered a sub-second Next.js SSR architecture with high-accessibility emergency UI, doctor directories, and instant appointment routing.',
          clientOutcome: 'Client Outcome: < 1.0s Page Load',
          metrics: [
            { label: 'PAGE LOAD', value: '< 1.0s' },
            { label: 'UPTIME', value: '99.9%' },
            { label: 'ACCESSIBILITY', value: '100 / 100' },
          ],
        },
        'aibulletin': {
          title: 'AIBulletin',
          category: 'AI News Platform',
          overview: 'A high-performance AI news aggregation platform tailored specifically for Indian developers and founders.',
          problem: 'Founders needed a signal-dense, noise-free source for AI news without generic tech news clutter or sponsored clickbait.',
          solution: 'Built a high-performance aggregation engine with automated RSS processing pipeline and Next.js static generation.',
          clientOutcome: 'Client Outcome: 71.7K Google Impressions',
          metrics: [
            { label: 'TOTAL IMPRESSIONS', value: '71.7K' },
            { label: 'ACTIVE USERS', value: '1.2K' },
            { label: 'AVG POSITION', value: '9.2' },
          ],
        },
        'lms-platform': {
          title: 'SSS Online Academy',
          category: 'EdTech Streaming Platform',
          overview: 'A lightweight, highly scalable Learning Management Platform engineered for independent educators to stream and monetize course content globally.',
          problem: 'The client faced crippling platform subscription fees and sluggish video playback on legacy platforms (Teachable/Kajabi), resulting in student churn.',
          solution: 'Engineered a bespoke video learning platform using Next.js, Mux Video streaming, and Stripe integration with sub-second lesson load times.',
          clientOutcome: 'Client Outcome: < 250ms Video Latency',
          metrics: [
            { label: 'ACTIVE STUDENTS', value: '1,000+' },
            { label: 'SUCCESS RATE', value: '100%' },
            { label: 'VIDEO LATENCY', value: '< 250ms' },
          ],
        },
        'bi-dashboard': {
          title: 'BI Dashboard',
          category: 'Business Intelligence Tool',
          overview: 'A bespoke Business Intelligence dashboard that unifies fragmented company data into a single, real-time pane of glass.',
          problem: 'Executives were drowning in fragmented data scattered across Stripe, Google Analytics, and internal databases, requiring hours of manual compilation.',
          solution: 'Built a unified dashboard aggregating real-time API data sources into performant, reactive interactive data visualizations.',
          clientOutcome: 'Client Outcome: 15h Saved Per Week',
          metrics: [
            { label: 'TIME SAVED', value: '15h/wk' },
            { label: 'REVENUE LEAK', value: '12% Saved' },
            { label: 'QUERY SPEED', value: '< 100ms' },
          ],
        },
        'jspark': {
          title: 'JSpark AI',
          category: 'Generative AI Platform',
          overview: 'An advanced AI-powered platform designed to accelerate productivity through intelligent automation and generative models.',
          problem: 'Enterprise teams needed automated AI workflows connected directly to their private data lakes without security risks or model hallucination.',
          solution: 'Designed and shipped a low-latency enterprise RAG platform with isolated vector clusters, structured JSON outputs, and guardrails.',
          clientOutcome: 'Client Outcome: 380ms LLM Query Latency',
          metrics: [
            { label: 'VECTOR RETRIEVAL', value: '100K Chunks' },
            { label: 'RESPONSE LATENCY', value: '380ms' },
            { label: 'ACCURACY SCORE', value: '99.4%' },
          ],
        },
        'jspark-prime': {
          title: 'JSpark Prime',
          category: 'Enterprise SaaS',
          overview: 'High-density mission-critical data visualization and B2B workflow intelligence platform.',
          problem: 'Enterprise clients required a scalable, secure, and highly available environment with elevated rate limits and dedicated capabilities.',
          solution: 'Architected an enterprise-grade SaaS architecture with enhanced security, role-based access, and optimized backend processing.',
          clientOutcome: 'Client Outcome: 99.99% Enterprise SLA',
          metrics: [
            { label: 'UPTIME SLA', value: '99.99%' },
            { label: 'DATA REFRESH', value: '< 50ms' },
            { label: 'SCALE LIMIT', value: '10M Events' },
          ],
        },
        'ssslux': {
          title: 'SSSLux Luxury',
          category: 'Luxury E-Commerce & 3D',
          overview: 'A world-class luxury digital commerce platform with immersive WebGL 3D product previews and headless checkout.',
          problem: 'High-end luxury brands struggle to convey tactile craftsmanship through flat 2D photography, leading to buyer hesitation.',
          solution: 'Engineered an immersive, WebGL-enhanced frontend with buttery smooth animations, deep aesthetic contrast, and ultra-premium typography.',
          clientOutcome: 'Client Outcome: 60 FPS WebGL Inspection',
          metrics: [
            { label: '3D CONFIGURATOR', value: '60 FPS' },
            { label: 'CHECKOUT HOPS', value: '1-Click' },
            { label: 'MOBILE SCORE', value: '100%' },
          ],
        },
      },
    },
  },
  hi: {
    nav: {
      work: 'प्रोजेक्ट्स',
      services: 'सेवाएं',
      process: 'प्रक्रिया',
      team: 'टीम',
      home: 'होम',
      contact: 'संपर्क',
      letsTalk: 'संपर्क करें',
      navigation: 'नेविगेशन',
      startProject: 'प्रोजेक्ट शुरू करें',
    },
    hero: {
      badge: 'वेब ऐप्स • SaaS MVPs • अप्लाइड AI और RAG',
      titleLine1: 'हम बनाते हैं',
      titleLine2: 'हाई-परफॉर्मेंस',
      titleLine3: 'वेब ऐप्स और AI',
      subtitle:
        'एक फाउंडर-नेतृत्व वाला डिजिटल इंजीनियरिंग स्टूडियो जो तिमाहियों के बजाय हफ्तों में प्रोडक्शन-रेडी सॉफ्टवेयर डिज़ाइन और तैयार करता है।',
      ctaPrimary: 'प्रोजेक्ट शुरू करें →',
      ctaSecondary: 'क्लाइंट प्रोजेक्ट्स देखें',
      pill1: '3–5 सप्ताह स्प्रिंट',
      pill2: '100% कोड और IP स्वामित्व',
      pill3: 'सीनियर फाउंडर-नेतृत्व',
    },
    proof: {
      heading: 'तेज़ी से बढ़ते स्टार्टअप्स और प्रमुख संस्थानों का भरोसा',
      subheading: 'प्रमाणित प्रोडक्शन परिणाम',
      clients: [
        { name: 'Care Well Health', category: 'हेल्थकेयर प्लेटफॉर्म', metric: '< 1s लोड टाइम' },
        { name: 'SSS Education', category: 'EdTech स्ट्रीमिंग', metric: '1000+ छात्र' },
        { name: 'AIBulletin', category: 'AI इंटेलिजेंस', metric: '71K+ इम्प्रेशन्स' },
        { name: 'JSpark AI', category: 'जनरेटिव AI SaaS', metric: 'एंटरप्राइज़ LLM' },
      ],
    },
    services: {
      eyebrow: 'प्रमुख सेवाएं',
      heading1: 'हम क्या',
      heading2: 'बनाते और शिप करते हैं।',
      subheading: 'वेंचर-समर्थित स्टार्टअप्स और बढ़ते व्यवसायों के लिए पारदर्शी स्प्रिंट पैकेज।',
      startBtn: 'यह प्रोजेक्ट शुरू करें',
      pillars: [
        {
          num: '01',
          title: 'फुल-स्टैक वेब और SaaS MVPs',
          subtitle: 'टर्नकी प्रोडक्ट इंजीनियरिंग',
          timeline: '4–6 सप्ताह',
          desc: 'डेटाबेस स्कीमा से लेकर क्लाउड डिप्लॉयमेंट तक संपूर्ण प्रोडक्ट इंजीनियरिंग। हम सुरक्षित ऑथ, पेमेंट गेटवे और कस्टम एडमिन पोर्टल के साथ स्केलेबल Next.js आर्किटेक्चर बनाते हैं।',
          deliverables: [
            'Next.js App Router और Server Actions',
            'PostgreSQL / Supabase आर्किटेक्चर',
            'RBAC ऑथ और सेशन सुरक्षा',
            'पेमेंट और सब्सक्रिप्शन इंटीग्रेशन',
            'कस्टम एडमिन डैशबोर्ड',
          ],
          image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Full-Stack MVP',
        },
        {
          num: '02',
          title: 'अप्लाइड AI और कस्टम RAG पाइपलाइन',
          subtitle: 'एंटरप्राइज़ नॉलेज रिट्रीवल',
          timeline: '1–3 सप्ताह',
          desc: 'अपने एप्लिकेशन को कॉन्टेक्स्ट-अवेयर AI से सशक्त बनाएं। हम कस्टम वेक्टर रिट्रीवल पाइपलाइन, सिमेंटिक सर्च और ऑटोनॉमस LLM एजेंट्स बनाते हैं।',
          deliverables: [
            'वेक्टर डेटाबेस सेटअप (pgvector / Pinecone)',
            'कस्टम चंकिंग और RAG रिट्रीवल',
            'प्राइवेट डेटाबेस कनेक्टर्स',
            'सब-सेकंड स्ट्रीमिंग लेटेंसी',
            'लागत और रेट-लिमिट नियंत्रण',
          ],
          image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'AI / RAG Integration',
        },
        {
          num: '03',
          title: 'हाई-इम्पैक्ट वेबसाइट और UI/UX',
          subtitle: 'ब्रांड और कन्वर्ज़न इंजन',
          timeline: '1–2 सप्ताह',
          desc: 'विज़िटर्स को हाई-टिकट क्लाइंट्स में बदलने के लिए कस्टम और सिनेमैटिक मार्केटिंग वेबसाइट्स। स्मूथ Framer Motion एनिमेशन और 100/100 परफॉर्मेंस के साथ।',
          deliverables: [
            'कस्टम UI/UX और आर्ट डायरेक्शन',
            'Framer Motion स्मूथ एनिमेशन',
            '100/100 Core Web Vitals ऑप्टिमाइज़ेशन',
            'टेक्निकल SEO और स्कीमा मार्कअप',
            'लीड कैप्चर और टेलीमेट्री',
          ],
          image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Landing Page',
        },
        {
          num: '04',
          title: 'डेडिकेटेड इंजीनियरिंग टीम',
          subtitle: 'फ्रैक्शनल सीनियर प्रोडक्ट टीम',
          timeline: 'मासिक स्प्रिंट',
          desc: 'आपकी कंपनी के साथ जुड़ी एक समर्पित सीनियर इंजीनियरिंग टीम। निरंतर फीचर डिलीवरी, आर्किटेक्चर स्केलिंग और परफॉर्मेंस ट्यूनिंग।',
          deliverables: [
            'केवल सीनियर इंजीनियर्स',
            'साप्ताहिक लाइव स्प्रिंट डेमो',
            'सीधा Slack / WhatsApp चैनल',
            'आर्किटेक्चर और कोड रिव्यू',
            'प्राथमिकता बग फिक्स और SLA',
          ],
          image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=75&w=800&auto=format&fit=crop',
          serviceKey: 'Custom Development',
        },
      ],
    },
    bento: {
      eyebrow: 'एजेंसी की विशेषता',
      heading1: 'स्पीड और स्केल के लिए निर्मित,',
      heading2: 'बिना किसी टेक्निकल डेट के।',
      card1Title: 'सीनियर और फाउंडर-नेतृत्व निष्पादन',
      card1Desc:
        'सीधे टेक्निकल डायरेक्टर्स के साथ काम करें जो आपका कोड आर्किटेक्ट और लिखते हैं। कोई जूनियर हैंडऑफ नहीं, सीधा Slack या WhatsApp संपर्क।',
      card1Badges: ['सीधा आर्किटेक्ट एक्सेस', 'दैनिक अपडेट्स', 'ज़ीरो आउटसोर्सिंग'],
      card2Title: '3–5 सप्ताह में लॉन्च',
      card2Desc:
        'हर 7 दिन में लाइव स्टेजिंग डिप्लॉयमेंट के साथ संरचित 2-सप्ताह के स्प्रिंट। पहले ही हफ्ते से अपना सॉफ्टवेयर लाइव टेस्ट करें।',
      card2Badge: '⚡ साप्ताहिक स्टेजिंग डेमो',
      card3Title: '100% IP और कोड स्वामित्व',
      card3Desc:
        'पहले दिन से हर कोड लाइन, डेटाबेस स्कीमा और एसेट के मालिक आप हैं। क्लीन GitHub रिपॉजिटरी और पूर्ण डॉक्यूमेंटेशन।',
      card3Badge: '🔒 क्लीन GitHub ट्रांसफर',
      card4Title: 'अप्लाइड AI और एंटरप्राइज़ RAG पाइपलाइन',
      card4Desc:
        'हम केवल बेसिक API प्रॉम्प्ट नहीं बनाते। हम आपके प्राइवेट डेटा पर आधारित कस्टम वेक्टर रिट्रीवल (pgvector, Pinecone) और ऑटोनॉमस एजेंट्स तैयार करते हैं।',
      card4Badges: ['वेक्टर रिट्रीवल', 'प्राइवेट डेटा ग्राउंडिंग', 'सब-सेकंड स्ट्रीमिंग'],
    },
    tech: {
      eyebrow: 'हमारा टेक स्टैक',
    },
    process: {
      title1: 'हमारी',
      title2: 'प्रक्रिया',
      subtitle: 'विश्वसनीय, पारदर्शी और तेज़ डिलीवरी के लिए निर्मित।',
      steps: [
        {
          num: '01',
          title: 'डिस्कवरी और आर्किटेक्चर',
          desc: 'कोड लिखने से पहले हम आपके बिजनेस लक्ष्य, सिस्टम आर्किटेक्चर, डेटाबेस स्कीमा और निश्चित माइलस्टोन तय करते हैं।',
        },
        {
          num: '02',
          title: 'निश्चित स्कोप और समयसीमा',
          desc: 'कोई अस्पष्ट घंटे-आधारित बिलिंग नहीं। आपको स्पष्ट स्प्रिंट प्रस्ताव, फिक्स्ड टाइमलाइन और गारंटीड स्कोप मिलता है।',
        },
        {
          num: '03',
          title: 'रैपिड स्प्रिंट्स और स्टेजिंग',
          desc: 'साप्ताहिक लाइव स्टेजिंग डिप्लॉयमेंट और निरंतर फीडबैक। पहले सप्ताह से ही आपका वास्तविक सॉफ्टवेयर प्रोडक्शन में चलता दिखता है।',
        },
        {
          num: '04',
          title: 'लॉन्च, हैंडओवर और SLA',
          desc: 'पूर्ण कोड और IP ट्रांसफर, ऑटोमेटेड CI/CD सेटअप, मॉनिटरिंग और पोस्ट-लॉन्च मेंटेनेंस वारंटी।',
        },
      ],
    },
    testimonials: {
      eyebrow: 'क्लाइंट प्रतिक्रिया',
      heading1: 'सिर्फ हमारी बात नहीं,',
      heading2: 'परिणामों पर भरोसा करें।',
      items: [
        {
          quote:
            'NPH Studio ने हमारे प्रोडक्ट को कॉन्सेप्ट से 4 सप्ताह में लाइव, रेवेन्यू-जनरेटिंग MVP में बदल दिया। Next.js और Supabase में उनकी तकनीकी दक्षता से हमने बिना किसी समस्या के पहले 500 पेड यूज़र्स ऑनबोर्ड किए।',
          name: 'सचिन',
          role: 'फाउंडर एवं प्रमुख शिक्षक',
          company: 'SSS Online Academy',
        },
        {
          quote:
            'हमें अपनी आपातकालीन सेवाओं और अस्पताल विभाग निर्देशिका को तेज़ी से डिजिटल करना था। NPH Studio ने सब-सेकंड लोड टाइम के साथ एक बेहद रिस्पॉन्सिव प्लेटफॉर्म दिया।',
          name: 'चंद्रेश्वर',
          role: 'संचालन निदेशक',
          company: 'Care Well Hospital',
        },
        {
          quote:
            'उनके RAG और ऑटोमेटेड AI पाइपलाइन ने हमारी एडिटोरियल टीम के हर हफ्ते 20 से अधिक घंटे बचाए। NPH Studio एक सच्चे टेक्निकल पार्टनर की तरह काम करता है।',
          name: 'हर्ष',
          role: 'प्रोडक्ट हेड',
          company: 'AIBulletin Media',
        },
      ],
    },
    cta: {
      badge: 'Q1/Q2 स्प्रिंट बुकिंग शुरू',
      heading1: 'क्या आप अपना अगला',
      heading2: 'डिजिटल प्रोजेक्ट लॉन्च करने को तैयार हैं?',
      desc: 'सीनियर तकनीकी ध्यान, साप्ताहिक लाइव डेमो और तेज़ डिलीवरी सुनिश्चित करने के लिए हम प्रति स्प्रिंट सीमित क्लाइंट्स ही लेते हैं।',
      startBtn: 'प्रोजेक्ट शुरू करें',
      whatsappBtn: 'WhatsApp पर चैट करें',
      g1: 'कुछ ही मिनटों में उत्तर',
      g2: '1–3 सप्ताह में लॉन्च',
      g3: '100% कोड स्वामित्व',
      g4: 'अनुरोध पर NDA',
    },
    footer: {
      heading1: 'आइए बनाएं',
      heading2: 'कुछ बेहद',
      heading3: 'शानदार।',
      navTitle: 'नेविगेशन',
      labLabel: 'लैब (R&D)',
      socialTitle: 'सोशल और संपर्क',
      emailUs: 'ईमेल करें',
      twitter: 'ट्विटर (X)',
      linkedin: 'लिंक्डइन',
      github: 'गिटहब (OS)',
      localTime: 'स्थानीय समय',
    },
    whatsapp: {
      title: 'NPH Studio से चैट करें',
      subtitle: 'हम आमतौर पर कुछ ही मिनटों में जवाब देते हैं।',
      label: 'आपका प्रश्न',
      placeholder: 'नमस्ते, मैं बनवाना चाहता हूँ...',
      send: 'संदेश भेजें',
    },
    workPreview: {
      eyebrow: 'प्रोडक्शन केस स्टडीज़',
      heading1: 'चयनित',
      heading2: 'प्रोजेक्ट्स',
      spotlight: 'स्पॉटलाइट',
      grid: 'ग्रिड',
      allBtn: 'सभी प्रोजेक्ट्स',
      launchBtn: 'लाइव साइट देखें',
      specsBtn: 'केस स्टडी विवरण',
      stackLabel: 'टेक स्टैक:',
      liveBadge: 'लाइव',
      specsImpactBtn: 'विवरण और प्रभाव',
      filters: {
        all: 'सभी प्रोजेक्ट्स',
        ai: 'AI और रिसर्च',
        saas: 'फुल-स्टैक SaaS',
        web: 'वेब और ई-कॉमर्स',
      },
      modalChallenge: 'चुनौती:',
      modalSolution: 'हमारा इंजीनियरिंग समाधान:',
      modalFeatures: 'मुख्य विशेषताएं:',
      modalOutcomes: 'प्रमुख परिणाम:',
      modalLaunchLive: 'लाइव देखें',
      projects: {
        'care-well': {
          name: 'केयर वेल हॉस्पिटल',
          category: 'हेल्थकेयर प्लेटफ़ॉर्म',
          tagline: '24/7 आपातकालीन देखभाल और PMJAY आयुष्मान योजना एकीकरण के साथ आधुनिक हेल्थकेयर पोर्टल।',
          problem: 'अस्पताल को गंभीर ट्रॉमा रोगियों को 24/7 आपातकालीन हेल्पलाइन, डॉक्टर शेड्यूल और सरकारी योजनाओं से जोड़ने के लिए एक अति-विश्वसनीय वेब प्लेटफ़ॉर्म की आवश्यकता थी।',
          solution: 'उच्च-सुगम्यता आपातकालीन UI, डॉक्टर निर्देशिका और त्वरित अपॉइंटमेंट रूटिंग के साथ सब-सेकंड Next.js SSR आर्किटेक्चर तैयार किया।',
          metrics: [
            { label: 'पेज लोड', value: '< 1.0s' },
            { label: 'अपटाइम', value: '99.9%' },
            { label: 'एक्सेसिबिलिटी', value: '100 / 100' },
          ],
          features: ['24/7 ट्रॉमा इमरजेंसी हॉटलाइन', 'विभाग और विशेषज्ञ निर्देशिका', 'सरकारी स्वास्थ्य योजना एकीकरण'],
          results: [
            'हजारों क्षेत्रीय रोगियों के लिए आपातकालीन संपर्क को डिजिटल बनाया।',
            'मोबाइल और डेस्कटॉप पर 100/100 Lighthouse एक्सेसिबिलिटी स्कोर प्राप्त किया।',
          ],
        },
        'aibulletin': {
          name: 'AIBulletin',
          category: 'AI न्यूज़ और इंटेलिजेंस इंजन',
          tagline: 'सैकड़ों रिसर्च फीड्स को प्रोसेस करने वाला हाई-थ्रूपुट AI न्यूज़ एग्रीगेशन इंजन।',
          problem: 'टेक फाउंडर्स को बिना फालतू खबरों के, AI रिसर्च और स्टार्टअप अपडेट्स के लिए एक सटीक और शोर-मुक्त स्रोत की आवश्यकता थी।',
          solution: 'सब-50ms पेज ट्रांज़िशन के लिए Supabase वेक्टर स्टोरेज और Next.js स्टैटिक जनरेशन के साथ एक ऑटोमेटेड RSS पार्सिंग पाइपलाइन बनाई।',
          metrics: [
            { label: 'सर्च इंप्रेशन', value: '71.7K' },
            { label: 'सक्रिय यूज़र्स', value: '1.2K' },
            { label: 'गूगल रैंक', value: 'Avg 9.2' },
          ],
          features: ['ऑटोमेटेड रिसर्च एग्रीगेटर', 'सिमेंटिक टैगिंग और फ़िल्टरिंग', 'ज़ीरो-लेटेंसी स्टैटिक जनरेशन'],
          results: [
            '71.7K+ सर्च इंप्रेशन के साथ Google Search पर ऑर्गेनिक रैंकिंग हासिल की।',
            'उच्च रिटेंशन के साथ 1,200+ मासिक सक्रिय डेवलपर्स और फाउंडर्स तक पहुंचे।',
          ],
        },
        'edtech': {
          name: 'SSS ऑनलाइन एकेडमी',
          category: 'एडटेक स्ट्रीमिंग प्लेटफ़ॉर्म',
          tagline: 'धीमे पुराने कोर्स सॉफ्टवेयर की जगह लेने वाला हाई-कॉनकरेंसी वीडियो लर्निंग LMS',
          problem: 'क्लाइंट को पुराने प्लेटफ़ॉर्म (Teachable/Kajabi) पर भारी मासिक शुल्क और धीमे वीडियो प्लेबैक के कारण छात्रों के ड्रॉप-ऑफ का सामना करना पड़ रहा था।',
          solution: 'Next.js, Mux Video स्ट्रीमिंग और Stripe इंटीग्रेशन के साथ सब-सेकंड लेसन लोड टाइम वाला कस्टम वीडियो लर्निंग प्लेटफ़ॉर्म बनाया।',
          metrics: [
            { label: 'नामांकित छात्र', value: '1,000+' },
            { label: 'वीडियो प्लेबैक', value: '< 250ms' },
            { label: 'प्लेटफ़ॉर्म शुल्क बचत', value: '0% Rev-Share' },
          ],
          features: ['एडैप्टिव बिटरेट वीडियो स्ट्रीमिंग', 'छात्र प्रगति और टेलीमेट्री इंजन', 'ऑटोमेटेड सर्टिफिकेट जनरेशन'],
          results: [
            'मासिक प्लेटफ़ॉर्म सब्सक्रिप्शन शुल्क समाप्त कर सालाना लाखों की बचत की।',
            'सब-सेकंड वीडियो प्लेबैक से कोर्स छोड़ने की दर में 40% से अधिक की कमी आई।',
          ],
        },
        'jspark-ai': {
          name: 'JSpark AI',
          category: 'जेनरेटिव AI प्लेटफ़ॉर्म',
          tagline: 'ऑटोनॉमस AI वर्कफ़्लो ऑटोमेशन और मल्टीमॉडल प्रॉम्प्ट सिंथेसिस।',
          problem: 'एंटरप्राइज टीमों को बिना सुरक्षा जोखिम या मॉडल भ्रम के, अपने निजी डेटा से सीधे जुड़े ऑटोमेटेड AI वर्कफ़्लो की आवश्यकता थी।',
          solution: 'आइसोलेटेड वेक्टर क्लस्टर्स, स्ट्रक्चर्ड JSON आउटपुट और गार्डरेल्स के साथ एक लो-लेटेंसी एंटरप्राइज RAG प्लेटफ़ॉर्म डिज़ाइन और शिप किया।',
          metrics: [
            { label: 'वेक्टर इंडेक्सिंग', value: '100k chunks' },
            { label: 'रिस्पॉन्स लेटेंसी', value: '380 ms' },
            { label: 'सटीकता स्कोर', value: '99.4%' },
          ],
          features: ['प्राइवेट डॉक्यूमेंट वेक्टराइज़ेशन', 'मल्टी-मॉडल रूटिंग और फ़ॉलबैक', 'एंटरप्राइज रोल-आधारित एक्सेस नियंत्रण'],
          results: [
            'एंटरप्राइज डॉक्यूमेंट सर्च और संश्लेषण का समय घंटों से घटाकर सेकंडों में कर दिया।',
            'सख्त रेसिप्रोकल रैंक फ्यूजन (RRF) रिट्रीवल के ज़रिए शून्य हैलुसिनेशन।',
          ],
        },
        'jspark-prime': {
          name: 'JSpark Prime',
          category: 'B2B एनालिटिक्स और SaaS',
          tagline: 'हाई-डेंसिटी मिशन-क्रिटिकल डेटा विज़ुअलाइज़ेशन और B2B वर्कफ़्लो इंटेलिजेंस।',
          problem: 'B2B अधिकारी कई अलग-अलग SaaS टूल्स में बिखरे डेटा से जूझ रहे थे और उन्हें रियल-टाइम ऑपरेशनल जानकारी नहीं मिल पा रही थी।',
          solution: 'हाई-डेंसिटी इंटरैक्टिव चार्ट्स, लाइव WebSockets स्ट्रीमिंग और ऑटोमेटेड रिपोर्ट्स के साथ एक केंद्रीकृत एनालिटिक्स डैशबोर्ड बनाया।',
          metrics: [
            { label: 'स्ट्रीम लेटेंसी', value: '< 50 ms' },
            { label: 'डेटा पॉइंट्स', value: '1M+ / sec' },
            { label: 'सुरक्षा', value: 'SOC 2 तैयार' },
          ],
          features: ['रियल-टाइम WebSocket इंजेशन', 'इंटरैक्टिव KPI एक्सप्लोरर', 'ऑटोमेटेड दैनिक Slack/ईमेल डाइजेस्ट'],
          results: [
            '8 अलग-अलग एंटरप्राइज डेटा स्रोतों को एक ही रिस्पॉन्सिव डैशबोर्ड में एकीकृत किया।',
            'पीक एंटरप्राइज क्वेरी लोड के तहत भी सब-50ms डेटा रिफ्रेश दर हासिल की।',
          ],
        },
        'ssslux': {
          name: 'SSSLux लक्ज़री',
          category: 'लक्ज़री ई-कॉमर्स और 3D',
          tagline: 'इंटरैक्टिव 3D प्रोडक्ट प्रीव्यू के साथ इमर्सिव लक्ज़री शॉपिंग अनुभव।',
          problem: 'हाई-एंड लक्ज़री ब्रांड्स 2D फ़ोटो के माध्यम से बारीक कारीगरी नहीं दिखा पाते थे, जिससे ग्राहकों में हिचकिचाहट होती थी।',
          solution: 'Three.js में इंटरैक्टिव 3D प्रोडक्ट इंस्पेक्शन और तेज़ Shopify चेकआउट के साथ एक कस्टम हेडलेस कॉमर्स स्टोरफ्रंट बनाया।',
          metrics: [
            { label: '3D कॉन्फ़िगरेटर', value: '60 FPS' },
            { label: 'चेकआउट', value: '1-क्लिक' },
            { label: 'मोबाइल ऑप्टिमाइज़्ड', value: '100%' },
          ],
          features: ['इंटरैक्टिव 3D मटेरियल इंस्पेक्टर', 'हेडलेस कार्ट और तेज़ चेकआउट', 'सिनेमैटिक स्मूथ पेज ट्रांज़िशन'],
          results: [
            'इंटरैक्टिव 3D प्रोडक्ट जुड़ाव के माध्यम से यूज़र टाइम-ऑन-पेज में 3.2x की वृद्धि।',
            'हेडलेस Shopify Storefront API के साथ चेकआउट की बाधाओं को समाप्त किया।',
          ],
        },
      },
      },
    inquiry: {
      title: 'अनुमान प्राप्त करें',
      subtitle: 'अपने प्रोजेक्ट के बारे में बताएं और हम समयसीमा व कोटेशन के साथ आपसे संपर्क करेंगे।',
      nameLabel: 'नाम',
      namePlaceholder: 'राहुल शर्मा',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'rahul@example.com',
      phoneLabel: 'फ़ोन / व्हाट्सएप',
      phonePlaceholder: '+91 98765 43210',
      serviceLabel: 'आवश्यक सेवा',
      serviceOptions: [
        { value: 'Landing Page', label: 'लैंडिंग पेज' },
        { value: 'Full-Stack MVP', label: 'फुल-स्टैक MVP' },
        { value: 'AI / RAG Integration', label: 'AI / RAG इंटीग्रेशन' },
        { value: 'Custom Development', label: 'कस्टम डेवलपमेंट' },
        { value: 'High-Impact Web Presence', label: 'हाई-इम्पैक्ट वेब उपस्थिति' },
        { value: 'Full-Stack MVP Sprint', label: 'फुल-स्टैक MVP स्प्रिंट' },
        { value: 'Dedicated Engineering Squad', label: 'समर्पित इंजीनियरिंग टीम' },
      ],
      budgetLabel: 'अनुमानित बजट',
      budgetPlaceholder: 'बजट चुनें...',
      budgetOptions: [
        { value: '₹20K - ₹50K', label: '₹20K - ₹50K' },
        { value: '₹50K - ₹1.5L', label: '₹50K - ₹1.5L' },
        { value: '₹1.5L - ₹5L', label: '₹1.5L - ₹5L' },
        { value: '₹5L+', label: '₹5L+' },
      ],
      timelineLabel: 'समयसीमा',
      timelinePlaceholder: 'समयसीमा चुनें...',
      timelineOptions: [
        { value: 'ASAP (Rush)', label: 'तुरंत (अर्जेंट)' },
        { value: '1-3 Weeks', label: '1-3 सप्ताह' },
        { value: '1-2 Months', label: '1-2 महीने' },
        { value: 'Flexible', label: 'लचीला' },
      ],
      detailsLabel: 'प्रोजेक्ट विवरण (वैकल्पिक)',
      detailsPlaceholder: 'अपने लक्ष्यों के बारे में संक्षेप में बताएं...',
      submitBtn: 'अनुमान का अनुरोध करें',
      errorSubmit: 'फॉर्म सबमिट करने में विफल।',
      errorCatch: 'कुछ गलत हो गया। कृपया पुनः प्रयास करें या व्हाट्सएप पर संदेश भेजें।',
      successTitle: 'अनुरोध प्राप्त हुआ',
      successMessage: 'हमें आपकी पूछताछ प्राप्त हो गई है और विवरण पर चर्चा करने के लिए हम 24 घंटे के भीतर आपसे संपर्क करेंगे।',
      doneBtn: 'विंडो बंद करें',
    },
    servicesPage: {
      headerTitle1: 'इंजीनियरिंग',
      headerTitle2: 'क्षमताएं',
      headerSubtitle: 'फुल-स्टैक प्रोडक्ट डेवलपमेंट के लिए पारदर्शी मूल्य। कोई छिपा शुल्क नहीं।',
      stickyEyebrow: 'हमारी सेवाएं',
      stickyTitle1: 'हम जो',
      stickyTitle2: 'सर्वश्रेष्ठ करते हैं।',
      stickySubtitle: 'हम ऐसे प्रीमियम डिजिटल प्रोडक्ट्स बनाने में विशेषज्ञ हैं जो सबसे अलग दिखते हैं। हाई-कन्वर्टिंग लैंडिंग पेज से लेकर मजबूत फुल-स्टैक SaaS प्लेटफ़ॉर्म तक।',
      popularBadge: 'सबसे लोकप्रिय',
      timelineLabel: 'समयसीमा',
      startingAtLabel: 'शुरुआती शुल्क',
      whatsIncluded: 'क्या शामिल है',
      ctaBtn: 'प्रोजेक्ट शुरू करें',
      items: [
        {
          title: 'हाई-इम्पैक्ट वेब उपस्थिति',
          subtitle: 'ब्रांड और कन्वर्ज़न इंजन',
          description: 'विज़िटर्स को हाई-टिकट क्लाइंट्स में बदलने के लिए डिज़ाइन की गई आकर्षक मार्केटिंग वेबसाइट्स। Next.js, Framer Motion और टेक्निकल SEO के साथ निर्मित।',
          timeline: '1–2 सप्ताह',
          startingAt: '₹25,000 से शुरू',
          popular: false,
          features: [
            'कस्टम UI/UX और आर्ट डायरेक्शन',
            'Framer Motion स्मूथ इंटरैक्शन्स',
            '100/100 Core Web Vitals ऑप्टिमाइज़ेशन',
            'टेक्निकल SEO और JSON-LD स्ट्रक्चर्ड डेटा',
            'एनालिटिक्स और लीड कैप्चर इंटीग्रेशन',
            'पूर्ण कोडबेस स्वामित्व और IP ट्रांसफर',
          ],
        },
        {
          title: 'फुल-स्टैक MVP स्प्रिंट',
          subtitle: 'टर्नकी प्रोडक्ट लॉन्च',
          description: 'वायरफ्रेम से लाइव यूज़र्स तक। हम स्केलेबल डेटाबेस, रोल-आधारित ऑथ, पेमेंट गेटवे और कस्टम एडमिन पोर्टल के साथ प्रोडक्शन-ग्रेड वेब ऐप्स बनाते हैं।',
          timeline: '4–6 सप्ताह',
          startingAt: '₹1,50,000 से शुरू',
          popular: true,
          features: [
            'Next.js App Router और Server Actions',
            'PostgreSQL / Supabase डेटा आर्किटेक्चर',
            'सुरक्षित ऑथ और RBAC अनुमतियाँ',
            'Stripe / Razorpay पेमेंट इंटीग्रेशन',
            'कस्टम एडमिन मैनेजमेंट पोर्टल',
            'ऑटोमेटेड CI/CD और क्लाउड डिप्लॉयमेंट',
          ],
        },
        {
          title: 'AI / RAG इंटीग्रेशन',
          subtitle: 'इंटेलिजेंट ऑटोमेशन और रिट्रीवल',
          description: 'अपने एप्लिकेशन को समझदार और संदर्भ-आधारित AI से सशक्त बनाएं। हम कस्टम वेक्टर रिट्रीवल पाइपलाइन्स, सिमेंटिक सर्च और ऑटोनॉमस LLM एजेंट्स बनाते हैं।',
          timeline: '3–5 सप्ताह',
          startingAt: '₹1,00,000 से शुरू',
          popular: false,
          features: [
            'वेक्टर डेटाबेस सेटअप (pgvector / Pinecone)',
            'कस्टम चंकिंग और RAG रिट्रीवल पाइपलाइन्स',
            'प्राइवेट नॉलेज बेस कनेक्टर्स',
            'लेटेंसी-ऑप्टिमाइज़्ड स्ट्रीम रिस्पॉन्स',
            'गार्डरेल्स, लागत और रेट लिमिट नियंत्रण',
            'लॉन्च के बाद ट्यूनिंग और मूल्यांकन',
          ],
        },
        {
          title: 'समर्पित इंजीनियरिंग टीम',
          subtitle: 'मासिक प्रोडक्ट रिटेनर',
          description: 'आपकी कंपनी में शामिल एक समर्पित सीनियर इंजीनियरिंग टीम। लगातार फ़ीचर शिपिंग, आर्किटेक्चर स्केलिंग, परफॉर्मेंस ट्यूनिंग और ऑन-कॉल विश्वसनीयता।',
          timeline: 'मासिक / निरंतर स्प्रिंट्स',
          startingAt: 'कस्टम / मासिक',
          popular: false,
          features: [
            'समर्पित फुल-स्टैक और सिस्टम्स इंजीनियर्स',
            'साप्ताहिक लाइव स्प्रिंट डेमो और डिप्लॉयमेंट्स',
            'सीधा Slack / WhatsApp एग्ज़ीक्यूटिव चैनल',
            'आर्किटेक्चर सलाह और कोड रिव्यू',
            'प्राथमिकता बग फिक्सिंग और SLAs',
            'लचीला संसाधन आवंटन',
          ],
        },
      ],
    },
    processPage: {
      title1: 'हम कैसे',
      title2: 'बनाते हैं',
      subtitle: 'कोई अनुमान नहीं। पूर्ण पारदर्शिता। हमारा सिद्ध 4-चरणीय फ्रेमवर्क।',
    },
    teamPage: {
      headerTitle1: 'हमारी',
      headerTitle2: 'इंजीनियरिंग टीम',
      headerSubtitle: 'एक अत्यधिक विशेषज्ञ, फुल-स्टैक टीम जो स्केलेबल प्रोडक्ट्स बनाती है।',
      viewLinkedin: 'लिंक्डइन देखें',
      members: [
        {
          name: 'नर्वदेश्वर',
          role: 'फाउंडर और टेक्निकल डायरेक्टर',
          bio: 'इंजीनियरिंग रणनीति, हाई-स्केल आर्किटेक्चर और AI/RAG सिस्टम डिज़ाइन का नेतृत्व करते हैं। सुनिश्चित करते हैं कि हर क्लाइंट प्लेटफ़ॉर्म एंटरप्राइज-ग्रेड परफॉर्मेंस और सुरक्षा मानकों को पूरा करे।',
        },
        {
          name: 'हर्ष',
          role: 'लीड सिस्टम्स और क्लाउड आर्किटेक्ट',
          bio: 'हाई-थ्रूपुट बैकएंड सेवाओं, PostgreSQL डेटाबेस मॉडलिंग और क्लाउड इन्फ्रास्ट्रक्चर में विशेषज्ञ। तेज़, सुरक्षित और किफायती क्लाइंट आर्किटेक्चर सुनिश्चित करते हैं।',
        },
        {
          name: 'प्रियंका',
          role: 'क्लाइंट पार्टनर और प्रोडक्ट मैनेजर',
          bio: 'आपकी सीधी एजेंसी संपर्क सूत्र। स्प्रिंट रोडमैप का समन्वय करती हैं, क्लाइंट संवाद संभालती हैं और समय पर प्रोजेक्ट लॉन्च सुनिश्चित करती हैं।',
        },
      ],
    },
    contactPage: {
      headerTitle1: 'प्रोजेक्ट',
      headerTitle2: 'शुरू करें',
      headerSubtitle: 'लॉन्च करने के लिए तैयार हैं? आइए कुछ असाधारण बनाएं।',
      leftTitle: 'आइए साथ',
      leftTitleHighlight: 'कुछ बेहतरीन बनाएं।',
      leftSubtitle: 'क्या आपके पास कोई महत्वाकांक्षी प्रोडक्ट आइडिया है? फॉर्म भरें या सीधे हमारी इंजीनियरिंग टीम से जुड़ें।',
      bookCall: 'डिस्कवरी कॉल बुक करें',
      bookCallSub: '15-मिनट टेक्निकल चर्चा',
      whatsappTitle: 'व्हाट्सएप पर चैट करें',
      whatsappSub: 'फाउंडर से तुरंत जवाब',
      nameLabel: 'आपका नाम *',
      namePlaceholder: 'राहुल शर्मा',
      emailLabel: 'ईमेल पता *',
      emailPlaceholder: 'rahul@company.com',
      phoneLabel: 'मोबाइल नंबर',
      phonePlaceholder: '+91 81783...',
      budgetLabel: 'प्रोजेक्ट बजट *',
      detailsLabel: 'प्रोजेक्ट विवरण *',
      detailsPlaceholder: 'अपनी समयसीमा, लक्ष्य और आप क्या बनवाना चाहते हैं, इसके बारे में बताएं...',
      submitBtn: 'प्रश्न भेजें',
      submitting: 'भेजा जा रहा है...',
      successTitle: 'संदेश प्राप्त हुआ!',
      successMessage: 'संपर्क करने के लिए धन्यवाद। हमारी इंजीनियरिंग टीम आपके प्रोजेक्ट विवरण की समीक्षा करेगी और 24 घंटे के भीतर आपसे संपर्क करेगी।',
    },
    workShowcase: {
      projPrefix: 'प्रोजेक्ट',
      challengeLabel: 'चुनौती:',
      solutionLabel: 'हमारा इंजीनियरिंग समाधान:',
      stackLabel: 'टेक स्टैक:',
      visitLive: 'लाइव प्लेटफ़ॉर्म देखें',
      fullCaseStudy: 'पूरी केस स्टडी',
      prevLabel: 'पिछला प्रोजेक्ट',
      nextLabel: 'अगला प्रोजेक्ट',
      liveBadge: 'लाइव',
      fallbackSubtitle: 'डिजिटल प्रोडक्ट आर्किटेक्चर',
      fallbackOutcome: 'सब-सेकंड रिस्पॉन्स टाइम के लिए इंजीनियर किया गया',
      clientOutcomeFallback: 'परिणाम: सब-सेकंड पेज लोड',
      inspectLive: 'लाइव देखें',
      browseAll: 'सभी प्रोडक्शन प्रोजेक्ट्स देखें',
      ofSelected: 'चयनित',
      studies: {
        'care-well-hospital': {
          title: 'केयर वेल हॉस्पिटल',
          category: 'हेल्थकेयर प्लेटफ़ॉर्म',
          overview: '24/7 आपातकालीन देखभाल और PMJAY आयुष्मान योजना एकीकरण के साथ आधुनिक हेल्थकेयर प्लेटफ़ॉर्म।',
          problem: 'सुपर स्पेशियलिटी अस्पताल को गंभीर ट्रॉमा रोगियों को 24/7 आपातकालीन हेल्पलाइन और सरकारी स्वास्थ्य योजनाओं से जोड़ने के लिए एक अति-विश्वसनीय डिजिटल उपस्थिति की आवश्यकता थी।',
          solution: 'उच्च-सुगम्यता आपातकालीन UI, डॉक्टर निर्देशिका और त्वरित अपॉइंटमेंट रूटिंग के साथ सब-सेकंड Next.js SSR आर्किटेक्चर तैयार किया।',
          clientOutcome: 'क्लाइंट परिणाम: < 1.0s पेज लोड',
          metrics: [
            { label: 'पेज लोड', value: '< 1.0s' },
            { label: 'अपटाइम', value: '99.9%' },
            { label: 'एक्सेसिबिलिटी', value: '100 / 100' },
          ],
        },
        'aibulletin': {
          title: 'AIBulletin',
          category: 'AI न्यूज़ प्लेटफ़ॉर्म',
          overview: 'विशेष रूप से भारतीय डेवलपर्स और फाउंडर्स के लिए तैयार हाई-परफॉर्मेंस AI न्यूज़ एग्रीगेशन प्लेटफ़ॉर्म।',
          problem: 'फाउंडर्स को सामान्य टेक खबरों या स्पॉन्सर्ड क्लिकबेट के बिना, AI न्यूज़ के लिए एक सटीक और शोर-मुक्त स्रोत की आवश्यकता थी।',
          solution: 'ऑटोमेटेड RSS प्रोसेसिंग पाइपलाइन और Next.js स्टैटिक जनरेशन के साथ हाई-परफॉर्मेंस एग्रीगेशन इंजन बनाया।',
          clientOutcome: 'क्लाइंट परिणाम: 71.7K गूगल इंप्रेशन',
          metrics: [
            { label: 'कुल इंप्रेशन', value: '71.7K' },
            { label: 'सक्रिय यूज़र्स', value: '1.2K' },
            { label: 'औसत रैंक', value: '9.2' },
          ],
        },
        'lms-platform': {
          title: 'SSS ऑनलाइन एकेडमी',
          category: 'एडटेक स्ट्रीमिंग प्लेटफ़ॉर्म',
          overview: 'स्वतंत्र शिक्षकों के लिए विश्व स्तर पर कोर्स स्ट्रीम और मोनेटाइज करने हेतु हल्का और अत्यधिक स्केलेबल लर्निंग मैनेजमेंट प्लेटफ़ॉर्म।',
          problem: 'क्लाइंट को पुराने प्लेटफ़ॉर्म (Teachable/Kajabi) पर भारी सब्सक्रिप्शन शुल्क और धीमे वीडियो प्लेबैक का सामना करना पड़ रहा था, जिससे छात्र ड्रॉप हो रहे थे।',
          solution: 'Next.js, Mux Video स्ट्रीमिंग और Stripe इंटीग्रेशन के साथ सब-सेकंड लेसन लोड टाइम वाला कस्टम वीडियो लर्निंग प्लेटफ़ॉर्म बनाया।',
          clientOutcome: 'क्लाइंट परिणाम: < 250ms वीडियो लेटेंसी',
          metrics: [
            { label: 'सक्रिय छात्र', value: '1,000+' },
            { label: 'सफलता दर', value: '100%' },
            { label: 'वीडियो लेटेंसी', value: '< 250ms' },
          ],
        },
        'bi-dashboard': {
          title: 'BI डैशबोर्ड',
          category: 'बिज़नेस इंटेलिजेंस टूल',
          overview: 'एक कस्टम बिज़नेस इंटेलिजेंस डैशबोर्ड जो बिखरे हुए कंपनी डेटा को एक ही रियल-टाइम स्क्रीन में एकीकृत करता है।',
          problem: 'अधिकारी Stripe, Google Analytics और आंतरिक डेटाबेस में बिखरे डेटा से जूझ रहे थे, जिसे मैन्युअल रूप से संकलित करने में घंटों लगते थे।',
          solution: 'रियल-टाइम API डेटा स्रोतों को तेज़, रिएक्टिव और इंटरैक्टिव डेटा विज़ुअलाइज़ेशन में एकत्र करने वाला एकीकृत डैशबोर्ड बनाया।',
          clientOutcome: 'क्लाइंट परिणाम: प्रति सप्ताह 15 घंटे की बचत',
          metrics: [
            { label: 'समय की बचत', value: '15h/wk' },
            { label: 'रेवेन्यू बचत', value: '12% बचत' },
            { label: 'क्वेरी स्पीड', value: '< 100ms' },
          ],
        },
        'jspark': {
          title: 'JSpark AI',
          category: 'जेनरेटिव AI प्लेटफ़ॉर्म',
          overview: 'इंटेलिजेंट ऑटोमेशन और जेनरेटिव मॉडल के माध्यम से उत्पादकता बढ़ाने के लिए डिज़ाइन किया गया एक उन्नत AI प्लेटफ़ॉर्म।',
          problem: 'एंटरप्राइज टीमों को बिना सुरक्षा जोखिम या मॉडल भ्रम के, अपने निजी डेटा लेक्स से सीधे जुड़े ऑटोमेटेड AI वर्कफ़्लो की आवश्यकता थी।',
          solution: 'आइसोलेटेड वेक्टर क्लस्टर्स, स्ट्रक्चर्ड JSON आउटपुट और गार्डरेल्स के साथ एक लो-लेटेंसी एंटरप्राइज RAG प्लेटफ़ॉर्म डिज़ाइन और शिप किया।',
          clientOutcome: 'क्लाइंट परिणाम: 380ms LLM क्वेरी लेटेंसी',
          metrics: [
            { label: 'वेक्टर रिट्रीवल', value: '100K चंक्स' },
            { label: 'रिस्पॉन्स लेटेंसी', value: '380ms' },
            { label: 'सटीकता स्कोर', value: '99.4%' },
          ],
        },
        'jspark-prime': {
          title: 'JSpark Prime',
          category: 'एंटरप्राइज SaaS',
          overview: 'हाई-डेंसिटी मिशन-क्रिटिकल डेटा विज़ुअलाइज़ेशन और B2B वर्कफ़्लो इंटेलिजेंस प्लेटफ़ॉर्म।',
          problem: 'एंटरप्राइज क्लाइंट्स को उच्च रेट लिमिट्स और समर्पित क्षमताओं के साथ एक स्केलेबल, सुरक्षित और उच्च उपलब्धता वाले वातावरण की आवश्यकता थी।',
          solution: 'उन्नत सुरक्षा, रोल-आधारित एक्सेस और ऑप्टिमाइज़्ड बैकएंड प्रोसेसिंग के साथ एंटरप्राइज-ग्रेड SaaS आर्किटेक्चर तैयार किया।',
          clientOutcome: 'क्लाइंट परिणाम: 99.99% एंटरप्राइज SLA',
          metrics: [
            { label: 'अपटाइम SLA', value: '99.99%' },
            { label: 'डेटा रिफ्रेश', value: '< 50ms' },
            { label: 'स्केल लिमिट', value: '10M इवेंट्स' },
          ],
        },
        'ssslux': {
          title: 'SSSLux लक्ज़री',
          category: 'लक्ज़री ई-कॉमर्स और 3D',
          overview: 'इमर्सिव WebGL 3D प्रोडक्ट प्रीव्यू और हेडलेस चेकआउट के साथ विश्व-स्तरीय लक्ज़री डिजिटल कॉमर्स प्लेटफ़ॉर्म।',
          problem: 'हाई-एंड लक्ज़री ब्रांड्स साधारण 2D फ़ोटो के माध्यम से बारीक कारीगरी नहीं दिखा पाते थे, जिससे ग्राहकों में हिचकिचाहट होती थी।',
          solution: 'स्मूथ एनिमेशन, गहरे कंट्रास्ट और प्रीमियम टाइपोग्राफी के साथ एक इमर्सिव, WebGL-आधारित फ्रंटएंड तैयार किया।',
          clientOutcome: 'क्लाइंट परिणाम: 60 FPS WebGL निरीक्षण',
          metrics: [
            { label: '3D कॉन्फ़िगरेटर', value: '60 FPS' },
            { label: 'चेकआउट', value: '1-क्लिक' },
            { label: 'मोबाइल स्कोर', value: '100%' },
          ],
        },
      },
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: DICTIONARY.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('nph_lang') : null;
    if (saved === 'hi' || saved === 'en') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nph_lang', next);
      document.documentElement.lang = next;
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: DICTIONARY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
