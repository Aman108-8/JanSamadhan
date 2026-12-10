import './App.css'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'

import AuthPage from './Component/Citizen/AuthPage'
import Home from './Component/Citizen/Home'
import RProblem from './Component/Citizen/RProblem'
import Mproblem from './Component/Citizen/Mproblem'
import Uploading from './Component/Citizen/Uploading'
import ExploreProblem from './Component/Citizen/ExploreProblem'

import Dashboard from './Component/Government/Dashboard'
import GovernmentRProblem from './Component/Government/RProblem'
import SMatching from './Component/Government/SMatching'
import ProgressMonitoring from './Component/Government/ProjectTracking'
import AssignmentDetails from './Component/Government/AssignmentDetails'

import IndustryDashboard from './Component/Indestry/IndustryDashboard'
import Explore from './Component/Indestry/Explore'
import MyProject from './Component/Indestry/MyProject'
import UpdateProject from './Component/Indestry/UpdateProject'
import IndustryAssignmentDetails from './Component/Indestry/AssignmentDetails'
import IndustryAuthPage from './Component/Indestry/IndustryAuthPage'
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Account Selection */}
        <Route
          path="/login"
          element={<AuthPage isLogin={true} />}
        />

        <Route
          path="/signup"
          element={<AuthPage isLogin={false} />}
        />

        <Route
          path="/home"
          element={<Home />}
        />

        <Route
          path="/report-problem"
          element={<RProblem />}
        />

        <Route
          path="/my-problems"
          element={<Mproblem />}
        />

        <Route
          path="/explore-problems"
          element={<ExploreProblem />}
        />

        <Route path="/report-problem/:problemId/upload" element={<Uploading />} />

        {/* Government */}
        <Route
          path="/government"
          element={<Navigate to="/government/dashboard" replace />}
        />

        <Route
          path="/government/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/government/reported-problems"
          element={<GovernmentRProblem />}
        />

        <Route
          path="/government/solver-matching"
          element={<SMatching />}
        />

        <Route
          path="/government/progress-monitoring"
          element={<ProgressMonitoring/>}
        />

        <Route
          path="/government/project-tracking"
          element={<ProgressMonitoring />}
        />

        <Route
          path="/government/project-tracking/:projectId"
          element={<AssignmentDetails />}
        />


        {/* Industry */}
        <Route
          path="/Industry"
          element={<Navigate to="/Industry/login" replace />}
        />
        
        <Route
          path="/Industry/login"
          element={<IndustryAuthPage />}
        />

        <Route
          path="/industry/dashboard"
          element={<IndustryDashboard />}
        />

        <Route
          path="/industry/explore"
          element={<Explore />}
        />

        <Route
          path="/industry/my-projects"
          element={<MyProject />}
        />

        <Route
          path="/industry/projects/:projectId/update"
          element={<UpdateProject />}
        />

        <Route
          path="/industry/projects/:organizationWorkId/details"
          element={<IndustryAssignmentDetails />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App