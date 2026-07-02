// import React, { useEffect, useState } from 'react'
// import Course from '../common/Course'
// import Layout from '../common/Layout'
// import { apiUrl } from '../common/Config'
// import { Link, useSearchParams } from 'react-router-dom'
// import Loading from '../common/Loading'
// import NotFound from '../common/NotFound'

// const Courses = () => {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const [categories, setCategories] = useState([]);
//   const [levels, setLevels] = useState([]);
//   const [languages, setLanguages] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [keyword, setKeyword] = useState('');
//   const [sort, setSort] = useState('desc');
//   const [loading, setLoading] = useState([]);

//   const [categoryChecked, setCategoryChecked] = useState(() => {
//     const category = searchParams.get('category');
//     return category ? category.split(',') : []
//   });

//   const [levelChecked, setLevelChecked] = useState(() => {
//     const level = searchParams.get('level');
//     return level ? level.split(',') : []
//   });

//   const [languageChecked, setLanguageChecked] = useState(() => {
//     const language = searchParams.get('language');
//     return language ? language.split(',') : []
//   });

//   const handleCategory = (e) => {
//     const { checked, value } = e.target;
//     if (checked) {
//       setCategoryChecked(prev => [...prev, value]);
//     } else {
//       setCategoryChecked(categoryChecked.filter(id => id != value))
//     }
//   }

//   const handleLevel = (e) => {
//     const { checked, value } = e.target;
//     if (checked) {
//       setLevelChecked(prev => [...prev, value]);
//     } else {
//       setLevelChecked(levelChecked.filter(id => id != value))
//     }
//   }

//    const handleLanguage = (e) => {
//     const { checked, value } = e.target;
//     if (checked) {
//       setLanguageChecked(prev => [...prev, value]);
//     } else {
//       setLanguageChecked(languageChecked.filter(id => id != value))
//     }
//   }

//   // const fetchCourses = () => {
//   //   let search=[];
//   //   let params= "";

//   //   if(categoryChecked.length > 0){
//   //     search.push(['category',categoryChecked])
//   //   }

//   //   if(search >0){
//   //     params=new URLSearchParams(search)
//   //   }
//   //   fetch(`${apiUrl}/fetch-courses?${params}`, {
//   //     method: 'GET',
//   //     headers: {
//   //       'Content-type': 'application/json',
//   //       'Accept': 'application/json'

//   //     }
//   //   }).then(res => res.json())
//   //     .then(result => {
//   //       //console.log(result);
//   //       if (result.status == 200) {
//   //         setCourses(result.data);
//   //       } else {
//   //         console.log("something went wrong");

//   //       }

//   //     })

//   // }


//   const fetchCourses = () => {
//     setLoading(true)
//     let params = new URLSearchParams();

//     if (categoryChecked.length > 0) {
//       params.append('category', categoryChecked.join(','));
//       setSearchParams(params)
//     }

//     if (levelChecked.length > 0) {
//       params.append('level', levelChecked.join(','));
//       setSearchParams(params)
//     }

//     if (languageChecked.length > 0) {
//       params.append('language', languageChecked.join(','));
//       setSearchParams(params)
//     }

//   if (keyword.length > 0) {
//     params.append('keyword', keyword);  
//   }

//    params.append('sort', sort);

//     fetch(`${apiUrl}/fetch-courses?${params.toString()}`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json'
//       }
//     }).then(res => res.json())
//       .then(result => {
//          setLoading(false)
//         if (result.status == 200) {
//           setCourses(result.data);
//         } else {
//           console.log("something went wrong");
//         }
//       });
//   }


//   const fetchCategories = () => {
//     fetch(`${apiUrl}/fetch-categories`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json'

//       }
//     }).then(res => res.json())
//       .then(result => {
//         //console.log(result);
//         if (result.status == 200) {
//           setCategories(result.data);
//         } else {
//           console.log("something went wrong");

//         }

//       })

//   }

//   const fetchLevels = () => {
//     fetch(`${apiUrl}/fetch-levels`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json'

//       }
//     }).then(res => res.json())
//       .then(result => {
//         //console.log(result);
//         if (result.status == 200) {
//           setLevels(result.data);
//         } else {
//           console.log("something went wrong");

//         }

//       })

//   }

//   const fetchLanguages = () => {
//     fetch(`${apiUrl}/fetch-languages`, {
//       method: 'GET',
//       headers: {
//         'Content-type': 'application/json',
//         'Accept': 'application/json'

//       }
//     }).then(res => res.json())
//       .then(result => {
//         //console.log(result);
//         if (result.status == 200) {
//           setLanguages(result.data);
//         } else {
//           console.log("something went wrong");

//         }

//       })

//   }

//   const clearFilter=()=>{
//     setLevelChecked([])
//     setCategoryChecked([])
//     setLanguageChecked([])
//     setKeyword('')
//     document.querySelectorAll('.form-check-input').forEach(element => element.checked = false)
//   }

//   useEffect(() => {
//     fetchCategories();
//     fetchLevels();
//     fetchLanguages();
//     fetchCourses();
//     // console.log(categoryChecked);

//   }, [categoryChecked, levelChecked,languageChecked,keyword,sort])

//   return (
//     <>
//       <Layout>
//         <div className='container pb-5 pt-3'>
//           <nav aria-label="breadcrumb">
//             <ol className="breadcrumb">
//               <li className="breadcrumb-item"><a href="#">Home</a></li>
//               <li className="breadcrumb-item active" aria-current="page">Courses</li>
//             </ol>
//           </nav>
//           <div className='row'>
//             <div className='col-lg-3'>
//               <div className='sidebar mb-5 card border-0'>
//                 <div className='card-body shadow'>
//                   <div className='mb-3 input-group'>
//                       <input 
//                       value={keyword}
//                       onChange={(e)=>setKeyword(e.target.value)}
//                       type="text" 
//                       className='form-control' 
//                       placeholder='Search by keyword' />
//                   <button className='btn btn-primary btn-sm'>search</button>
//                   </div>
                  
//                   <div className='pt-3'>
//                     <h3 className='h5 mb-2'>Category</h3>
//                     <ul>
//                       {
//                         categories && categories.map(category => {
//                           return (
//                             <li key={category.id}>
//                               <div className="form-check">
//                                 <input
//                                   defaultChecked={searchParams.get('category') ? searchParams.get('category').includes(category.id) : false}
//                                   onClick={(e) => handleCategory(e)}
//                                   className="form-check-input"
//                                   type="checkbox" value={category.id}
//                                   id={`category-${category.id}`} />
//                                 <label className="form-check-label" htmlFor={`category-${category.id}`}>
//                                   {category.name}
//                                 </label>
//                               </div>
//                             </li>
//                           )
//                         })
//                       }
//                     </ul>
//                   </div>
//                   <div className='mb-3'>
//                     <h3 className='h5  mb-2'>Level</h3>
//                     <ul>
//                       {
//                         levels && levels.map(level => {
//                           return (
//                             <li key={level.id}>
//                               <div className="form-check">
//                                 <input
//                                   defaultChecked={searchParams.get('level') ? searchParams.get('level').includes(level.id) : false}
//                                   onClick={(e) => handleLevel(e)}
//                                   className="form-check-input"
//                                   type="checkbox"
//                                   value={level.id}
//                                   id={`level-${level.id}`} />
//                                 <label className="form-check-label" htmlFor={`levels-${level.id}`}>
//                                   {level.name}
//                                 </label>
//                               </div>
//                             </li>
//                           )
//                         })
//                       }

//                     </ul>
//                   </div>
//                   <div className='mb-3'>
//                     <h3 className='h5 mb-2'>Language</h3>
//                     <ul>
//                       {
//                         languages && languages.map(language => {
//                           return (
//                             <li key={language.id}>
//                               <div className="form-check">
//                                 <input
//                                   defaultChecked={searchParams.get('language') ? searchParams.get('language').includes(language.id) : false}
//                                   onClick={(e) => handleLanguage(e)}
//                                   className="form-check-input"
//                                   type="checkbox"
//                                   value={language.id}
//                                   id={`language-${language.id}`} />
//                                 <label className="form-check-label" htmlFor={`language-${language.id}`}   >
//                                   {language.name}
//                                 </label>
//                               </div>
//                             </li>
//                           )
//                         })
//                       }

//                     </ul>
//                   </div>
//                   <Link onClick={()=>clearFilter()}  className='clear-filter'>Clear All Filters</Link>
//                 </div>
//               </div>
//             </div>
//             <div className='col-lg-9'>
//               <section className='section-3'>
//                 <div className='d-flex justify-content-between mb-3 align-items-center'>
//                   <div className='h5 mb-0'>
//                     {/* 10 courses found */}
//                   </div>
//                   <div>
//                     <select 
//                      value={sort}
//                      onChange={(e)=>setSort(e.target.value)}
//                      className='form-select'>
//                       <option value="desc">Newset First</option>
//                       <option value="asc">Oldest First</option>
//                     </select>
//                   </div>
//                 </div>
//                 <div className="row gy-4">
//                   {
//                     loading == false && courses.length ==0 && <NotFound/>
//                   }
//                   {
//                     loading == true && <Loading/>
//                   }
//                   {
//                     loading == false && courses && courses.map(course => {
//                       return (
//                         <Course
//                          key={course.id}
//                           featurCourse={course}
//                           customClasses="col-lg-4 col-md-6"
//                         />
//                       )
//                     })
//                   }

//                 </div>
//               </section>
//             </div>
//           </div>
//         </div>
//       </Layout>
//     </>
//   )
// }

// export default Courses



import React, { useEffect, useState } from 'react';
import Course from '../common/Course';
import Layout from '../common/Layout';
import { apiUrl } from '../common/Config';
import { Link, useSearchParams } from 'react-router-dom';
import Loading from '../common/Loading';
import NotFound from '../common/NotFound';

const Courses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [levels, setLevels]         = useState([]);
  const [languages, setLanguages]   = useState([]);
  const [courses, setCourses]       = useState([]);
  const [keyword, setKeyword]       = useState('');
  const [sort, setSort]             = useState('desc');
  const [loading, setLoading]       = useState(false);

  const [categoryChecked, setCategoryChecked] = useState(() => {
    const c = searchParams.get('category');
    return c ? c.split(',') : [];
  });
  const [levelChecked, setLevelChecked] = useState(() => {
    const l = searchParams.get('level');
    return l ? l.split(',') : [];
  });
  const [languageChecked, setLanguageChecked] = useState(() => {
    const l = searchParams.get('language');
    return l ? l.split(',') : [];
  });

  const handleCategory = (e) => {
    const { checked, value } = e.target;
    setCategoryChecked(prev => checked ? [...prev, value] : prev.filter(id => id != value));
  };
  const handleLevel = (e) => {
    const { checked, value } = e.target;
    setLevelChecked(prev => checked ? [...prev, value] : prev.filter(id => id != value));
  };
  const handleLanguage = (e) => {
    const { checked, value } = e.target;
    setLanguageChecked(prev => checked ? [...prev, value] : prev.filter(id => id != value));
  };

  const fetchCourses = () => {
    setLoading(true);
    let params = new URLSearchParams();
    if (categoryChecked.length > 0) { params.append('category', categoryChecked.join(',')); setSearchParams(params); }
    if (levelChecked.length > 0)    params.append('level', levelChecked.join(','));
    if (languageChecked.length > 0) params.append('language', languageChecked.join(','));
    if (keyword)     params.append('keyword', keyword);
    if (sort)        params.append('sort', sort);

    fetch(`${apiUrl}/fetch-courses?${params}`, {
      method: 'GET', headers: { 'Content-type': 'application/json', 'Accept': 'application/json' }
    }).then(res => res.json()).then(result => {
      setLoading(false);
      if (result.status == 200) setCourses(result.data);
    }).catch(() => setLoading(false));
  };

  const fetchCategories = () => {
    fetch(`${apiUrl}/fetch-categories`, { method: 'GET', headers: { 'Content-type': 'application/json', 'Accept': 'application/json' } })
      .then(res => res.json()).then(result => { if (result.status == 200) setCategories(result.data); });
  };
  const fetchLevels = () => {
    fetch(`${apiUrl}/fetch-levels`, { method: 'GET', headers: { 'Content-type': 'application/json', 'Accept': 'application/json' } })
      .then(res => res.json()).then(result => { if (result.status == 200) setLevels(result.data); });
  };
  const fetchLanguages = () => {
    fetch(`${apiUrl}/fetch-languages`, { method: 'GET', headers: { 'Content-type': 'application/json', 'Accept': 'application/json' } })
      .then(res => res.json()).then(result => { if (result.status == 200) setLanguages(result.data); });
  };

  const clearFilter = () => {
    setLevelChecked([]); setCategoryChecked([]); setLanguageChecked([]); setKeyword('');
    document.querySelectorAll('.form-check-input').forEach(el => el.checked = false);
  };

  useEffect(() => {
    fetchCategories(); fetchLevels(); fetchLanguages(); fetchCourses();
  }, [categoryChecked, levelChecked, languageChecked, keyword, sort]);

  const activeFilters = categoryChecked.length + levelChecked.length + languageChecked.length;

  return (
    <Layout>
      {/* Page hero */}
      <div className="page-hero">
        <div className="container">
          <div className="page-hero__breadcrumb">
            <Link to="/">Home</Link>
            <span className="sep">›</span>
            <span style={{ color: '#fff' }}>Courses</span>
          </div>
          <h1>Browse All Courses</h1>
          <p>Expand your knowledge with our expert-led courses</p>
        </div>
      </div>

      <div className="container" style={{ padding: '36px 24px 72px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 28, alignItems: 'start' }}>

          {/* Sidebar filters */}
          <div className="filter-card">
            <div className="card">
              {/* Search */}
              <div className="filter-card__section">
                <div className="filter-card__title">Search</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    type="text"
                    className="form-control"
                    placeholder="Search courses…"
                    style={{ fontSize: 13 }}
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="filter-card__section">
                <div className="filter-card__title">Category</div>
                {categories.map(category => (
                  <label key={category.id}>
                    <input
                      defaultChecked={searchParams.get('category') ? searchParams.get('category').includes(category.id) : false}
                      onClick={handleCategory}
                      className="form-check-input"
                      type="checkbox" value={category.id}
                      id={`category-${category.id}`}
                    />
                    {category.name}
                  </label>
                ))}
              </div>

              {/* Levels */}
              <div className="filter-card__section">
                <div className="filter-card__title">Level</div>
                {levels.map(level => (
                  <label key={level.id}>
                    <input
                      defaultChecked={searchParams.get('level') ? searchParams.get('level').includes(level.id) : false}
                      onClick={handleLevel}
                      className="form-check-input"
                      type="checkbox" value={level.id}
                      id={`level-${level.id}`}
                    />
                    {level.name}
                  </label>
                ))}
              </div>

              {/* Languages */}
              <div className="filter-card__section">
                <div className="filter-card__title">Language</div>
                {languages.map(language => (
                  <label key={language.id}>
                    <input
                      defaultChecked={searchParams.get('language') ? searchParams.get('language').includes(language.id) : false}
                      onClick={handleLanguage}
                      className="form-check-input"
                      type="checkbox" value={language.id}
                      id={`language-${language.id}`}
                    />
                    {language.name}
                  </label>
                ))}
              </div>

              {activeFilters > 0 && (
                <div className="filter-card__section">
                  <button
                    onClick={clearFilter}
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%' }}
                  >
                    ✕ Clear All Filters ({activeFilters})
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Courses grid */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>
                {!loading && `${courses.length} course${courses.length !== 1 ? 's' : ''} found`}
              </div>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="form-select"
                style={{ width: 'auto', fontSize: 13 }}
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>

            <div className="row gy-4">
              {loading === false && courses.length === 0 && <NotFound />}
              {loading === true  && <Loading />}
              {loading === false && courses.map(course => (
                <Course key={course.id} featurCourse={course} customClasses="col-lg-4 col-md-6" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Courses;
