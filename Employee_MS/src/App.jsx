import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import Login from './Components/Login'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import Dashboard from './Components/dashboard'
import Home from './Components/Home'
import Employee from './Components/Employee'
import Category from './Components/Category'
import Profile from './Components/Profile'
import ChangePassword from './Components/ChangePassword'
import ForgotPassword from './Components/ForgotPassword'
import ResetPassword from './Components/ResetPassword'
import AddCategory from './Components/AddCategory'
import AddEmployee from './Components/AddEmployee'
import EditEmployee from './Components/EditEmployee'
import EditProfile from './Components/EditProfile'
import Start from './Components/Start'
import EmployeeLogin from './Components/EmployeeLogin'
import EmployeeDetail from './Components/EmployeeDetail'
import PrivateRoute from './Components/PrivateRoute'

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Start />}></Route>
      <Route path='/adminlogin' element={<Login />}></Route>
      <Route path='/employee_login' element={<EmployeeLogin />}></Route>
      <Route path='/employee_detail/:id' element={<EmployeeDetail />}></Route>
      <Route path='/dashboard' element={
        <PrivateRoute >
          <Dashboard />
        </PrivateRoute>
      }>
        <Route index element={<Home />}></Route>
        <Route path='employee' element={<Employee />}></Route>
        <Route path='category' element={<Category />}></Route>
        <Route path='profile' element={<Profile />}></Route>
  <Route path='edit-profile' element={<EditProfile />}></Route>
        <Route path='change-password' element={<ChangePassword />}></Route>
        <Route path='add_category' element={<AddCategory />}></Route>
        <Route path='add_employee' element={<AddEmployee />}></Route>
        <Route path='edit_employee/:id' element={<EditEmployee />}></Route>
      </Route>
      <Route path='/forgot' element={<ForgotPassword />}></Route>
      <Route path='/reset' element={<ResetPassword />}></Route>
    </Routes>
    </BrowserRouter>
  )
}

export default App