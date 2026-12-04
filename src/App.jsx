import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import AiMatchesPage from './pages/AiMatchesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import PostSkillPage from './pages/PostSkillPage';
import WorkspacePage from './pages/WorkspacePage';
import ContactPage from './pages/ContactPage';
import { PrivacyPolicyPage, TermsOfServicePage } from './pages/PolicyPages';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8fc]">
      <Navbar />
      <main className="flex-grow"><Outlet /></main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/profile/*" element={<WorkspacePage />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/features" element={<ExplorePage />} />
          <Route path="/ai-matches" element={<AiMatchesPage />} />
          <Route path="/ai-matcher" element={<AiMatchesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/how" element={<HowItWorksPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/post-skill" element={<PostSkillPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/contact-us" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
