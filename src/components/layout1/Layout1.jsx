import React from 'react'

import HomeNav from '../home/HomeNav'
import { Outlet } from 'react-router-dom'

export default function Layout1() {
  return (
    <>
    <HomeNav/>
    <div className="container mx-auto">
      <Outlet/>
    </div>
    </>
  )
}
