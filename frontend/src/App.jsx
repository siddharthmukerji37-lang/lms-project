import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './components/pages/Home'
import Detail from './components/pages/Detail'
import Login from './components/pages/Login'
import Register from './components/pages/Register'
import GoogleCallback from './components/pages/GoogleCallback'
import MyCourses from './components/pages/account/MyCourses'
import WatchCourse from './components/pages/account/WatchCourse'
import ChangePassword from './components/pages/account/ChangePassword'
import Courses from './components/pages/Courses'
import MyLearning from './components/pages/account/MyLearning'

import { Toaster } from 'react-hot-toast'
import Dashboard from './components/pages/account/Dashboard'
import { RequireAuth } from './components/common/RequireAuth'
import CreateCourse from './components/pages/account/courses/CreateCourse'
import EditCourses from './components/pages/account/courses/EditCourses'
import EditLesson from './components/pages/account/courses/EditLesson'
import LeaveRating from './components/pages/account/courses/LeaveRating'
import Profile from './components/pages/account/Profile'
import AdminApp from './components/admin/AdminApp'
import Checkout from './components/pages/Checkout'


function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/courses' element={<Courses />} />
          <Route path='/detail/:id' element={<Detail />} />
          <Route path='/account/login' element={<Login />} />
          <Route path='/account/register' element={<Register />} />
          <Route path='/account/google/callback' element={<GoogleCallback />} />
          <Route path='/account/my-courses' element={<MyCourses />} />
          
          <Route path='/account/my-learning' element={
            <RequireAuth>
              <MyLearning />
            </RequireAuth>
          } />

           <Route
            path='/account/change-password' element={
              <RequireAuth>
                <ChangePassword />
              </RequireAuth>
            } />

          <Route
            path='/account/watch-course/:id' element={
              <RequireAuth>
                <WatchCourse />
              </RequireAuth>
            } />

          <Route
            path='/account/profile' element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            } />

          <Route
            path='/account/leave-rating/:id' element={
              <RequireAuth>
                <LeaveRating />
              </RequireAuth>
            } />

          <Route path='/account/dashboard' element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          } />

          <Route path='/account/courses/create' element={
            <RequireAuth>
              <CreateCourse />
            </RequireAuth>
          } />


          <Route path='/account/courses/edit/:id' element={
            <RequireAuth>
              <EditCourses />
            </RequireAuth>
          } />

          <Route path='/account/courses/edit-lesson/:id/:courseId' element={
            <RequireAuth>
              <EditLesson />
            </RequireAuth>
          } />
          <Route path="/checkout/:id" element={<RequireAuth><Checkout /></RequireAuth>} />

            <Route path='/admin/*' element={<AdminApp />} />

        </Routes>
      </BrowserRouter>
      <Toaster
        position='right-top'
        reverseOrder={false}
      />
    </>
  )
}

export default App
