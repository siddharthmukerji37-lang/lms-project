import React from 'react'
import Layout from '../common/Layout'
import Hero from '../common/Hero'
import FeaturedCatagories from '../common/FeaturedCatagories'
import FeaturedCoures from '../common/FeaturedCoures'

function Home() {
  return (
    <Layout>
        <Hero/> 
        <FeaturedCatagories/>
        <FeaturedCoures/>
    </Layout>
  )
}

export default Home
