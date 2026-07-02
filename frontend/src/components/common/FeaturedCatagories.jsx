// import React, { useEffect, useState } from 'react'
// import { apiUrl, token } from './Config';
// import { Link } from 'react-router-dom';
// function FeaturedCatagories() {
//     const [categories, setCategories] = useState([]);

//     const fetchCategories = async () => {
//         await fetch(`${apiUrl}/fetch-categories`, {
//             method: 'GET',
//             headers: {
//                 'Content-type': 'application/json',
//                 'Accept': 'application/json',
//                 'authorization': `Bearer ${token}`
//             }
//         })
//             .then(res => res.json())
//             .then(result => {

//                 if (result.status == 200) {
//                     setCategories(result.data)
//                 } else {
//                     console.log("something went wrong ");

//                 }

//             })

//     }

//     useEffect(() => {
//         fetchCategories();
//     }, [])

//     return (
//         <section className='section-2'>
//             <div className="container">
//                 <div className='section-title py-3  mt-4'>
//                     <h2 className='h3'>Explore Categories</h2>
//                     <p>Discover categories designed to help you excel in your professional and personal growth.</p>
//                 </div>
//                 <div className='row gy-3'>
//                     {
//                         categories && categories.map(category => {
//                             return (
//                                 <div key={category.id} className='col-6 col-md-6 col-lg-3' >
//                                     <div className='card shadow border-0'>
//                                         <div className='card-body'><Link className='text-decoration-none text-dark'>{category.name}</Link></div>
//                                     </div>
//                                 </div>
//                             )
//                         })
//                     }
//                 </div>
//             </div>
//         </section>
//     )
// }

// export default FeaturedCatagories



import { useEffect, useState } from 'react';
import { apiUrl, token } from './Config';
import { Link } from 'react-router-dom';

const ICONS = ['💻','🎨','📊','🧠','📱','🎬','🌐','✏️','🔬','🎵','🏆','📷'];

function FeaturedCatagories() {
  const [categories, setCategories] = useState([]);

  const fetchCategories = async () => {
    await fetch(`${apiUrl}/fetch-categories`, {
      method: 'GET',
      headers: { 'Content-type': 'application/json', 'Accept': 'application/json', 'authorization': `Bearer ${token}` }
    }).then(res => res.json()).then(result => {
      if (result.status == 200) setCategories(result.data);
    });
  };

  useEffect(() => { fetchCategories(); }, []);

  return (
    <section className="section-pad" style={{ background: '#fff' }}>
      <div className="container">
        <div className="section-heading">
          <div className="eyebrow">Categories</div>
          <h2>Explore What You Love</h2>
          <p>Discover categories designed to help you excel in your professional and personal growth.</p>
        </div>
        <div className="cat-grid">
          {categories && categories.map((category, i) => (
            <Link
              key={category.id}
              to={`/courses?category=${category.id}`}
              className="cat-pill"
            >
              <span className="icon">{ICONS[i % ICONS.length]}</span>
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedCatagories;





