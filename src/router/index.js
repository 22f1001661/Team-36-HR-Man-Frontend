import { createRouter, createWebHistory } from "vue-router";
import LoginPortal from "../views/LoginPortal.vue";
import CandidateRegistration from "../views/CandidateRegistration.vue";
import CandidateDashboard from "../views/CandidateDashboard.vue";
import TADashboard from "../views/TADashboard.vue";
import PostNewJob from "../views/PostNewJob.vue";
import CandidateDiscovery from "../views/CandidateDiscovery.vue";
import CandidateProfile from "../views/CandidateProfile.vue";
import MyInterviews from "../views/MyInterviews.vue";
import InterviewerDashboard from "../views/InterviewerDashboard.vue";
import SubmittedFeedback from "../views/SubmittedFeedback.vue";

import AdminDashboard from "../views/AdminDashboard.vue";
import InterviewFeedbackForm from "../views/InterviewFeedbackForm.vue";
import TertiaryUserPortal from "../views/TertiaryUserPortal.vue";
import SystemAccess from "@/views/SystemAccess.vue";

const routes = [
  {
    path: "/",
    name: "Login",
    component: LoginPortal,
  },
  {
    path: "/register",
    name: "Register",
    component: CandidateRegistration,
  },
  {
    path: "/dashboard",
    name: "Dashboard",
    component: CandidateDashboard,
  },
  {
    path: "/ta_dashboard",
    name: "TADashBoard",
    component: TADashboard,
  },
  {
    path: "/post_job",
    name: "PostJob",
    component: PostNewJob,
  },
  {
    path: "/candidates/:jobTitle",
    name: "SmartDiscovery",
    component: CandidateDiscovery,
    props: true,
  },
  {
    path: "/candidate/:id",
    name: "CandidateProfile",
    component: CandidateProfile,
  },
  {
    path: "/my_interviews",
    name: "MyInterviews",
    component: MyInterviews,
  },
  {
    path: "/interviewer_dashboard",
    name: "InterviewerDashboard",
    component: InterviewerDashboard,
  },
  {
    path: "/submitted_feedback",
    name: "SubmittedFeedback",
    component: SubmittedFeedback,
  },

  // More routes will be added
  {
    path: "/admin_dashboard",
    name: "AdminDashboard",
    component: AdminDashboard,
  },
  {
    path: "/admin_dashboard/system_access",
    name: "SystemAccess",
    component: SystemAccess,
  },
  {
    path: "/interview_feedback/:interviewId?",
    name: "InterviewFeedback",
    component: InterviewFeedbackForm,
  },
  {
    path: "/tertiary_portal",
    name: "TertiaryPortal",
    component: TertiaryUserPortal,
  },
  // Notifications route will be added next

  {
    path: "/notifications",
    name: "Notifications",
    component: () => import("../views/NotificationCenter.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;
