# MindWell

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.22118681.svg)](https://doi.org/10.5281/zenodo.22118681)
[![PWA Directory](https://img.shields.io/badge/PWA%20Directory-In--depth%20Review-0d9488?logo=pwa&logoColor=white)](https://pwa.directory/directory/mindwell)

**MindWell Support** is the support and crisis-assistance service of the
MindWell open-source mental health platform.

## 📋 Project Overview

MindWell is an open-source mental health platform providing trusted, practical, and accessible wellbeing support to a global audience. The platform combines mental health education, self-reflection tools, wellbeing activities, and pathways to connect with psychologists. Designed with a privacy-first approach, MindWell empowers users to learn about mental health conditions, reflect on their wellbeing, and access professional support when needed.

## ✨ What MindWell Is

- ✅ Educational mental health resource platform
- ✅ Self-reflection and awareness tools
- ✅ Access to verified psychologists
- ✅ Privacy-first design
- ✅ Free and open-source

## 🚫 What MindWell Is Not

- ❌ Not a diagnostic tool
- ❌ Not a replacement for professional medical care
- ❌ Not an emergency crisis service
- ❌ Not AI-powered therapy or counseling

## 🎯 Features

### Mental Health Education

**393 Mental Health Conditions** - Comprehensive educational content covering:
- Anxiety Disorders (Generalized Anxiety, Panic Disorder, Social Anxiety, Phobias, etc.)
- Mood Disorders (Major Depression, Bipolar Disorder, Dysthymia, etc.)
- Trauma-Related Conditions (PTSD, Complex PTSD, Acute Stress Disorder)
- Eating Disorders (Anorexia, Bulimia, Binge Eating Disorder)
- Personality Disorders (Borderline, Narcissistic, Antisocial, etc.)
- Psychotic Disorders (Schizophrenia, Schizoaffective Disorder)
- Neurodevelopmental Conditions (ADHD, Autism Spectrum Disorder)
- Substance Use Disorders
- And many more mental health conditions

### Self-Reflection Tools

**20 Non-Diagnostic Assessments** - Screening tools for self-awareness and reflection:
- PHQ-9 (Depression screening)
- GAD-7 (Anxiety screening)
- PCL-5 (PTSD screening)
- AUDIT (Alcohol use screening)
- CAGE (Substance use screening)
- Y-BOCS (OCD symptoms)
- MDQ (Bipolar screening)
- ASRS (ADHD screening)
- EAT-26 (Eating disorder screening)
- And 11 additional specialized assessments

**Important**: These assessments are for educational and self-reflection purposes only, not for diagnosis.

### Therapy & Meditation

- **Evidence-based therapy techniques** - Educational resources on CBT (Cognitive Behavioral Therapy), DBT (Dialectical Behavior Therapy), and ACT (Acceptance and Commitment Therapy)
- **Guided meditation library** - Curated meditation resources with various techniques and durations

### Mood Tracking

- **Offline-first design** - Works without internet connection
- **Device-only storage** - Uses browser IndexedDB
- **No cloud sync or server storage** - Your data never leaves your device
- **Visual charts and pattern recognition** - Track emotional patterns over time
- **Complete privacy** - No one can access your mood data but you

### Community Support

- **Authenticated peer support posting** - Signed-in users can create, edit, and delete their own content
- **Moderation logic and community guidelines** - Ensures respectful interactions
- **Publicly readable community** - Anyone can browse posts; do not share identifying or sensitive details
- **Anonymous participation** - Share experiences without revealing identity

### Clinical Support

- **Access to 2 assistant clinical psychologists** - Verified mental health professionals
- **First session free** (availability-based) - Initial consultation at no cost
- **Direct WhatsApp and phone contact** - Easy communication channels
- **Not intended to replace emergency or hospital care** - Complementary support only

### Crisis Resources

- **Bangladesh**: Kaan Pete Roi: 09612-119911 (daily 3:00 PM–3:00 AM, no holidays)
- **US**: 988 Suicide & Crisis Lifeline
- **Global resources** organized by country

### Wellbeing Games

- Interactive tools for focus, stress relief, and emotional regulation
- Mindfulness activities
- Short guided exercises

### Bilingual Support

- 🇬🇧 **English** - Full support
- 🇧🇩 **Bengali (বাংলা)** - Full support

## 🔒 Privacy & Data Protection

### Our Privacy Commitments:

- ✅ **No persistent server storage of personal data** — mood tracking and chat history stay in your browser. Server APIs provide reference content only.
- ✅ **Mood data stays on your device only** - Uses browser IndexedDB, never transmitted
- ✅ **No AI analysis or profiling** - No automated behavioral analysis
- ✅ **No selling or sharing data** - Your data is never monetized
- ✅ **Community writes require authentication** - Posts are publicly readable; do not share sensitive or identifying details
- ✅ **No user profiling or behavioral advertising** - Google Analytics 4 is used for site-level page-view measurement; see the privacy notice for data-handling details

### Technical Implementation:

- Mood tracker uses browser IndexedDB for local storage
- No authentication required for privacy-sensitive features
- Static generation where possible for performance
- Client-side rendering for sensitive features

## ⚕️ Medical & Ethical Disclaimer

**FOR EDUCATIONAL PURPOSES ONLY**

- MindWell is **NOT** a diagnostic system
- MindWell is **NOT** a substitute for licensed medical or psychological care
- Self-reflection assessments are screening tools, not diagnostic instruments
- In crisis, use emergency support: 999 (Bangladesh), 911 (US), or local emergency services
- Always consult qualified healthcare professionals for diagnosis and treatment

## 🛠️ Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: Shadcn UI
- **Storage**: IndexedDB (client-side)
- **Deployment**: Vercel
- **Performance**: Lighthouse-optimized
- **Accessibility**: WCAG AA compliant

## 💻 Local Development Setup

### Prerequisites

- Node.js 18.18+ (recommended: latest LTS)
- npm 9+

### Installation

```bash
# Clone repository
git clone https://github.com/rudra496/mindwell.git
cd mindwell

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Troubleshooting dependency installation

If you see registry or package resolution issues (for example `next: not found` after install attempts), set npm registry explicitly and reinstall:

```bash
npm config set registry https://registry.npmjs.org/
npm install
```

Then start development:

```bash
npm run dev
```

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm start
```

### Code Quality

```bash
# Run ESLint
npm run lint

# Type checking
npx tsc --noEmit
```

### Folder Structure

```
src/
├── app/              # Next.js App Router pages and layouts
├── components/       # React components
│   ├── homepage/     # Homepage sections
│   ├── layout/       # Layout components
│   ├── safety/       # Safety and crisis components
│   └── ui/           # Shadcn UI components
├── lib/              # Utilities and configurations
└── data/             # Static data (psychologists, disorders, etc.)

public/
├── images/           # Static images
└── manifest.json     # PWA manifest
```

## 🌍 Deployment

### Vercel (Recommended)

MindWell is optimized for Vercel deployment:

1. Fork this repository
2. Import to Vercel
3. Deploy with default settings
4. No environment variables required for basic features

**Live Site**: https://mindwell-navy.vercel.app/
- **PWA Directory Listing**: [MindWell on PWA Directory](https://pwa.directory/directory/mindwell) (Featured In-Depth Review)

### Other Platforms

Compatible with any Next.js hosting provider:
- Netlify
- AWS Amplify
- Cloudflare Pages
- Self-hosted Node.js

## 📱 Capacitor Android Wrapper (Hosted URL mode)

This repository includes Capacitor configuration for wrapping the hosted web app in an Android shell.

- Config file: `capacitor.config.ts`
- Runtime bootstrap: `src/components/capacitor/CapacitorRuntimeBootstrap.tsx`
- Scripts:
  - `npm run cap:sync`
  - `npm run cap:sync:android`
  - `npm run cap:open:android`

See `CAPACITOR_ANDROID_SETUP.md` for full setup, hardening, and release guidance.

## 🎨 Performance & SEO

- ✅ Lighthouse score optimized
- ✅ Core Web Vitals compliant
- ✅ Responsive mobile-first design
- ✅ PWA-ready with offline support
- ✅ Semantic HTML for accessibility
- ✅ Open Graph and Twitter Card metadata
- ✅ Catalogued & Reviewed on [PWA Directory](https://pwa.directory/directory/mindwell)

## 🌐 Internationalization

- 🇬🇧 **English** - Full support
- 🇧🇩 **Bengali (বাংলা)** - Full support

Language preference stored locally, no server required.

## 🤝 Contributing

Contributions welcome from:
- Developers (features, bug fixes, performance)
- Designers (UX/UI improvements)
- Mental health professionals (content accuracy)
- Accessibility experts (WCAG compliance)
- Translators (additional languages)

### How to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -m 'Add improvement'`)
4. Push to branch (`git push origin feature/improvement`)
5. Open a Pull Request

### Contribution Guidelines

- Respect privacy-first design principles
- Maintain educational (not diagnostic) tone
- Follow existing code style
- Add tests for new features
- Update documentation

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

You are free to:
- ✅ Use commercially
- ✅ Modify and distribute
- ✅ Use privately

Conditions:
- Include original license and copyright notice

## 📞 Contact & Support

### For General Inquiries:
- **Email**: contactmindwellorg@gmail.com
- **Phone**: +8801988223165

### For Funding & Partnerships:
- Email: contactmindwellorg@gmail.com

### Connect with MindWell:
- **Facebook**: https://www.facebook.com/share/17uZeJjmBc/
- **LinkedIn**: https://www.linkedin.com/in/rudrasarker
- **GitHub**: https://github.com/rudra496/mindwell

### Developer:
- **Rudra Sarker** - Founder & Lead Developer
- Portfolio: https://rudra496.github.io/site

### Inspired by:
- **Dr. Farzana Hussain, Ph.D.** - Clinical Psychology Professor
- LinkedIn: https://www.linkedin.com/in/farzanahussain/

## 🌟 Acknowledgments

- All mental health professionals who reviewed content
- Open-source community contributors
- Organizations providing crisis resources (SAMHSA, NAMI, Crisis Text Line, etc.)
- UN Sustainable Development Goals (SDG 3: Good Health & Well-being, SDG 4: Quality Education)

## 📊 Project Stats

- **393** Mental health conditions documented
- **20** Self-reflection assessments
- **2** Assistant clinical psychologists
- **2** Languages supported (English, Bengali)
- **Fully** open-source
- **0** Data collected on servers

## 🚀 Roadmap

- [ ] Expand psychologist network
- [ ] Add more crisis resources by country
- [ ] Additional language support
- [ ] Enhanced accessibility features
- [ ] Community moderation tools
- [ ] Educational video content

## ⚠️ Important Notes

1. **Not for Emergencies**: If you're in crisis, contact local emergency services immediately
2. **Not Diagnostic**: Assessments are for self-reflection only, not medical diagnosis
3. **Privacy First**: Your mental health data never leaves your device
4. **Professional Care**: Always consult licensed professionals for mental health concerns

---

**Made with care for mental health awareness 💚**

**Aligned with UN SDG 3 (Good Health & Well-being) and SDG 4 (Quality Education)**


## 📱 Capacitor Android Wrapper Workflow

MindWell supports Capacitor hosted URL mode for Android WebView packaging without changing the web architecture.

### Wrapper commands

```bash
npm install
npx cap add android
npm run cap:sync:android
npm run cap:open:android
```

### Authentication behavior

- Browser runtime uses Firebase `signInWithPopup`.
- Capacitor native runtime uses Firebase `signInWithRedirect`.
- Redirect completion is handled on app startup and via Capacitor `appUrlOpen` events.
- After successful login, community context is restored automatically.

### Android testing steps

1. Start wrapper and tap **Open Community**.
2. Trigger Google sign-in and complete account selection.
3. Confirm app returns and community is reopened.
4. Disable network and verify offline banner appears.
5. Tap **Open network settings** and reconnect.
6. Confirm app refreshes once internet returns.
7. Test back button on nested route (goes back).
8. Test back button at root (double-press exits).
9. Start meditation playback and confirm TTS audio output.

---

## More Open Source Projects

| Project | Stars | Description |
|---------|-------|-------------|
| [StealthHumanizer](https://github.com/rudra496/StealthHumanizer) | ![Stars](https://img.shields.io/github/stars/rudra496/StealthHumanizer?style=social) | Free AI text humanizer — 13 providers, no login |
| [EdgeBrain](https://github.com/rudra496/EdgeBrain) | ![Stars](https://img.shields.io/github/stars/rudra496/EdgeBrain?style=social) | Edge AI inference — sub-100ms, no cloud |
| [DevRoadmaps](https://github.com/rudra496/devroadmaps) | ![Stars](https://img.shields.io/github/stars/rudra496/devroadmaps?style=social) | 17 career paths, 1700+ free resources |
| [CodeVista](https://github.com/rudra496/codevista) | ![Stars](https://img.shields.io/github/stars/rudra496/codevista?style=social) | AI code analysis & security scanner |
| [Nexus Agent](https://github.com/rudra496/nexus-agent) | ![Stars](https://img.shields.io/github/stars/rudra496/nexus-agent?style=social) | Self-evolving local AI agent framework |
| [ScienceLab 3D](https://github.com/rudra496/sciencelab3d) | ![Stars](https://img.shields.io/github/stars/rudra496/sciencelab3d?style=social) | 40+ virtual STEM experiments |
| [SightlineAI](https://github.com/rudra496/sightlineai) | ![Stars](https://img.shields.io/github/stars/rudra496/sightlineai?style=social) | AI smart glasses for the blind |

---

<div align="center">

**[⭐ Star this repo](../../stargazers) · [🍴 Fork it](../../fork) · [👤 Follow @rudra496](https://github.com/rudra496)**

</div>

## Connect

- [![GitHub](https://img.shields.io/badge/GitHub-rudra496-181717?logo=github)](https://github.com/rudra496)
- [![LinkedIn](https://img.shields.io/badge/LinkedIn-rudrasarker-0A66C2?logo=linkedin)](https://www.linkedin.com/in/rudrasarker)
- [![X/Twitter](https://img.shields.io/badge/X-@Rudra496-000000?logo=x)](https://x.com/Rudra496)
- [![YouTube](https://img.shields.io/badge/YouTube-@rudrasarker496-FF0000?logo=youtube)](https://youtube.com/@rudrasarker496)
- [![Dev.to](https://img.shields.io/badge/Dev.to-rudra__sarker-000000?logo=devdotto)](https://dev.to/rudra_sarker)
