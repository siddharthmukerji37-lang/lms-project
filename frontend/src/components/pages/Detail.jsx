
import React, { useEffect, useState } from 'react'
import { Rating } from 'react-simple-star-rating'
import ReactPlayer from 'react-player'
import { Accordion, Badge, ListGroup, Card } from "react-bootstrap";
import Layout from '../common/Layout';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiUrl, convertMinutesToHours } from '../common/Config';
import { LuMonitorPlay } from "react-icons/lu";
import Loading from '../common/Loading';
import FreePreview from '../common/FreePreview';
import toast from 'react-hot-toast'

const Detail = () => {
  const [rating, setRating] = useState(0)
  const [loading, setLoading] = useState(true)
  const [course, setCourse] = useState(null)
  const [freeLesson, setFreeLesson] = useState(null)
  const [enrolled, setEnrolled] = useState(false)
  const [openChapter, setOpenChapter] = useState(0)
  const params = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = (lesson) => { setShow(true); setFreeLesson(lesson); }

  const getToken = () => {
    const raw = localStorage.getItem('userInfoLms');
    return raw ? JSON.parse(raw).token : null;
  };

  const fetchCourse = async () => {
    setLoading(true)
    const token = getToken();
    await fetch(`${apiUrl}/fetch-course/${params.id}`, {
      method: 'GET',
      headers: {
        'Content-type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    }).then(res => res.json()).then(result => {
      setLoading(false)
      if (result.status == 200) {
        setCourse(result.data)
        setEnrolled(!!result.is_enrolled)
      }
    })
  }

  const enrollCourse = async () => {
    const token = getToken();
    if (!token) {
      toast.error("Please login to enroll in this course");
      navigate('/account/login');
      return;
    }
    if (course.price && parseFloat(course.price) > 0) {
      navigate(`/checkout/${course.id}`);
      return;
    }
    const res = await fetch(`${apiUrl}/payment/enroll-free`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ course_id: course.id })
    });
    const data = await res.json();
    if (data.status === 200) { toast.success(data.message); navigate(`/account/watch-course/${course.id}`); }
    else if (data.status === 409) { toast.success("Already enrolled!"); navigate(`/account/watch-course/${course.id}`); }
    else { toast.error(data.message); }
  };

  useEffect(() => { fetchCourse(); }, [])

  const isFree = !course?.price || parseFloat(course?.price) === 0;

  return (
    <Layout>
      {freeLesson && <FreePreview show={show} handleClose={handleClose} freeLesson={freeLesson} />}

      {loading && <div style={{ padding: '80px 0', textAlign: 'center' }}><Loading /></div>}

      {!loading && course && (
        <>
          {/* ── Hero Banner ─────────────────────────────────────────────── */}
          <div className="detail-hero">
            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
              {/* Breadcrumb */}
              <div className="page-hero__breadcrumb" style={{ marginBottom: 20 }}>
                <Link to="/">Home</Link>
                <span className="sep">›</span>
                <Link to="/courses">Courses</Link>
                <span className="sep">›</span>
                <span style={{ color: 'rgba(255,255,255,.7)', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}>{course.title}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 48, alignItems: 'start' }}
                className="detail-hero-grid">
                <div>
                  {course?.category?.name && (
                    <span style={{
                      display: 'inline-block', background: 'rgba(108,71,255,.25)',
                      border: '1px solid rgba(108,71,255,.5)', color: '#c4b8ff',
                      borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 700,
                      letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 16,
                    }}>{course.category.name}</span>
                  )}

                  <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)', color: '#fff', marginBottom: 18, letterSpacing: '-.025em', lineHeight: 1.18 }}>
                    {course.title}
                  </h1>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 22, opacity: .85 }}>
                    {course?.rating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ fontWeight: 700, color: '#fbbf24', fontSize: 15 }}>{course.rating}</span>
                        <Rating readonly initialValue={parseFloat(course.rating)} size={18} />
                        <span style={{ fontSize: 13, color: 'rgba(255,255,255,.6)' }}>({course.reviews?.length || 0} reviews)</span>
                      </div>
                    )}
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,.65)' }}>
                      👥 {course?.enrollments_count || 0} students enrolled
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13, color: 'rgba(255,255,255,.65)' }}>
                    {course?.level?.name && <span>📋 {course.level.name}</span>}
                    {course?.language?.name && <span>🌐 {course.language.name}</span>}
                    {course?.chapters_count && <span>📚 {course.chapters_count} chapters</span>}
                    {course?.total_lessons && <span>🎬 {course.total_lessons} lessons</span>}
                    {course?.total_duration && <span>⏱ {convertMinutesToHours(course.total_duration)}</span>}
                  </div>
                </div>

                {/* Spacer for the sticky card */}
                <div style={{ height: 1 }} />
              </div>
            </div>
          </div>

          {/* ── Main Content ─────────────────────────────────────────────── */}
          <div className="container" style={{ padding: '40px 24px 80px' }}>
            <div className="detail-layout">

              {/* LEFT COLUMN */}
              <div>

                {/* Overview */}
                <DetailSection title="📖 Course Overview">
                  <p style={{ color: '#475569', lineHeight: 1.8, fontSize: 15 }}>{course?.description}</p>
                </DetailSection>

                {/* What you'll learn */}
                {course.outcomes?.length > 0 && (
                  <DetailSection title="✅ What You'll Learn">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '10px 24px' }}>
                      {course.outcomes.map((outcome, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                          <span style={{
                            width: 22, height: 22, borderRadius: 6, background: '#d1fae5',
                            color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13, fontWeight: 700, flexShrink: 0, marginTop: 1
                          }}>✓</span>
                          <span style={{ fontSize: 14, color: '#334155', lineHeight: 1.55 }}>{outcome?.text}</span>
                        </div>
                      ))}
                    </div>
                  </DetailSection>
                )}

                {/* Requirements */}
                {course.requirements?.length > 0 && (
                  <DetailSection title="📋 Requirements">
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                      {course.requirements.map((req, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                          <span style={{ color: '#6c47ff', fontWeight: 700, marginTop: 1 }}>→</span>
                          <span style={{ fontSize: 14, color: '#475569', lineHeight: 1.6 }}>{req?.text}</span>
                        </li>
                      ))}
                    </ul>
                  </DetailSection>
                )}

                {/* Course Structure */}
                {course.chapters?.length > 0 && (
                  <DetailSection title="🎬 Course Structure">
                    <div style={{
                      display: 'flex', gap: 20, flexWrap: 'wrap',
                      marginBottom: 20, padding: '12px 16px',
                      background: '#f0edff', borderRadius: 12, fontSize: 13, fontWeight: 600, color: '#6c47ff'
                    }}>
                      <span>📚 {course.chapters_count} Chapters</span>
                      <span>🎬 {course.total_lessons} Lectures</span>
                      <span>⏱ {convertMinutesToHours(course.total_duration)}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {course.chapters.map((chapter, index) => (
                        <div key={index} style={{
                          border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden',
                          transition: 'box-shadow .2s',
                        }}>
                          {/* Chapter Header */}
                          <button
                            onClick={() => setOpenChapter(openChapter === index ? -1 : index)}
                            style={{
                              width: '100%', padding: '14px 20px',
                              background: openChapter === index ? '#f0edff' : '#f8fafc',
                              border: 'none', cursor: 'pointer', textAlign: 'left',
                              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                              fontFamily: 'inherit', transition: 'background .15s',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <span style={{
                                width: 28, height: 28, borderRadius: 8,
                                background: openChapter === index ? '#6c47ff' : '#e2e8f0',
                                color: openChapter === index ? '#fff' : '#64748b',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 12, fontWeight: 700, flexShrink: 0,
                              }}>{index + 1}</span>
                              <span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{chapter?.title}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                              <span style={{ fontSize: 12, color: '#64748b' }}>
                                {chapter?.lessons_count} lectures · {convertMinutesToHours(chapter?.lessons_sum_duration)}
                              </span>
                              <span style={{ fontSize: 14, color: '#6c47ff', fontWeight: 700 }}>
                                {openChapter === index ? '▲' : '▼'}
                              </span>
                            </div>
                          </button>

                          {/* Lessons */}
                          {openChapter === index && (
                            <div>
                              {chapter.lessons && chapter.lessons.map((lesson, li) => (
                                <div key={li} style={{
                                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                  padding: '11px 20px 11px 60px',
                                  borderTop: '1px solid #f1f5f9',
                                  background: '#fff',
                                  fontSize: 14,
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: '#334155' }}>
                                    <LuMonitorPlay style={{ color: '#94a3b8', fontSize: 15, flexShrink: 0 }} />
                                    <span>{lesson?.title}</span>
                                    {enrolled ? (
                                      <button
                                        onClick={() => navigate(`/account/watch-course/${course.id}`)}
                                        style={{
                                          background: '#d1fae5', color: '#059669', border: 'none',
                                          borderRadius: 20, padding: '2px 10px', fontSize: 11,
                                          fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                                        }}
                                      >▶ Watch</button>
                                    ) : lesson.is_free_preview === 'yes' ? (
                                      <button
                                        onClick={() => handleShow(lesson)}
                                        style={{
                                          background: '#f0edff', color: '#6c47ff', border: 'none',
                                          borderRadius: 20, padding: '2px 10px', fontSize: 11,
                                          fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                                        }}
                                      >Preview</button>
                                    ) : (
                                      <button
                                        onClick={() => toast.error('🔒 Enroll in this course to unlock this lesson')}
                                        style={{
                                          background: '#f1f5f9', color: '#94a3b8', border: 'none',
                                          borderRadius: 20, padding: '2px 10px', fontSize: 11,
                                          fontWeight: 700, cursor: 'not-allowed', fontFamily: 'inherit',
                                        }}
                                      >🔒 Locked</button>
                                    )}
                                  </div>
                                  <span style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0, marginLeft: 12 }}>
                                    {convertMinutesToHours(lesson?.duration)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </DetailSection>
                )}

                {/* Reviews */}
                <DetailSection title={`⭐ Student Reviews (${course.reviews?.length || 0})`}>
                  {course.reviews?.length === 0 && (
                    <p style={{ color: '#94a3b8', fontSize: 14 }}>No reviews yet. Be the first to review this course!</p>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {course.reviews && course.reviews.map(review => (
                      <div key={review.id} style={{
                        padding: '20px 0', borderBottom: '1px solid #f1f5f9',
                        display: 'flex', gap: 16,
                      }}>
                        {/* Avatar */}
                        <div style={{
                          width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                          background: 'linear-gradient(135deg,#6c47ff,#a855f7)',
                          color: '#fff', fontWeight: 800, fontSize: 18,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {review?.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{review?.user?.name}</span>
                            <Rating readonly initialValue={review.rating} size={14} />
                            <span style={{ fontSize: 12, color: '#94a3b8' }}>{review.created_at?.substring(0, 10)}</span>
                          </div>
                          <p style={{ margin: 0, fontSize: 14, color: '#475569', lineHeight: 1.65 }}>{review.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </DetailSection>
              </div>

              {/* RIGHT COLUMN — Sticky Enroll Card */}
              <div style={{ position: 'relative' }}>
                <div className="enroll-card card" style={{
                  borderRadius: 20, overflow: 'hidden',
                  boxShadow: '0 20px 60px rgba(15,23,42,.15)',
                  border: '1px solid #e2e8f0',
                }}>
                  {/* Course Image */}
                  {course.course_small_image && (
                    <div style={{ overflow: 'hidden', aspectRatio: '16/9' }}>
                      <img
                        src={course.course_small_image}
                        alt={course.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                  )}

                  <div className="card-body" style={{ padding: '24px' }}>
                    {/* Price */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 20 }}>
                      <span className="enroll-card__price">
                        {isFree ? 'Free' : `$${course.price}`}
                      </span>
                      {course.cross_price && (
                        <span className="enroll-card__cross">${course.cross_price}</span>
                      )}
                      {course.cross_price && course.price && (
                        <span style={{
                          fontSize: 12, fontWeight: 700, color: '#10b981',
                          background: '#d1fae5', padding: '2px 8px', borderRadius: 20,
                        }}>
                          {Math.round(100 - (parseFloat(course.price) / parseFloat(course.cross_price)) * 100)}% OFF
                        </span>
                      )}
                    </div>

                    {/* CTA Button */}
                    {enrolled ? (
                      <button
                        onClick={() => navigate(`/account/watch-course/${course.id}`)}
                        className="btn btn-primary btn-lg btn-w100"
                        style={{ marginBottom: 12 }}
                      >
                        ▶ Go to Course
                      </button>
                    ) : (
                      <button
                        onClick={() => enrollCourse()}
                        className="btn btn-primary btn-lg btn-w100"
                        style={{ marginBottom: 12 }}
                      >
                        {isFree ? '🎓 Enroll for Free' : `💳 Buy Now — $${course.price}`}
                      </button>
                    )}

                    <p style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', margin: '0 0 20px' }}>
                      30-day money-back guarantee
                    </p>

                    {/* Course includes */}
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 18 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
                        This course includes:
                      </p>
                      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        {[
                          { icon: '♾️', text: 'Full lifetime access' },
                          { icon: '📱', text: 'Access on mobile & desktop' },
                          { icon: '🏆', text: 'Certificate of completion' },
                          { icon: '⬇️', text: 'Downloadable resources' },
                          { icon: '💬', text: 'Community access' },
                        ].map((item, i) => (
                          <li key={i} style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '7px 0', fontSize: 13, color: '#475569',
                            borderBottom: i < 4 ? '1px solid #f8fafc' : 'none',
                          }}>
                            <span>{item.icon}</span>
                            {item.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div style={{
                    background: '#f8fafc', borderTop: '1px solid #f1f5f9',
                    padding: '16px 24px',
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
                  }}>
                    {[
                      { label: 'Level', value: course?.level?.name || '—' },
                      { label: 'Language', value: course?.language?.name || '—' },
                      { label: 'Chapters', value: course?.chapters_count || '—' },
                      { label: 'Duration', value: course?.total_duration ? convertMinutesToHours(course.total_duration) : '—' },
                    ].map((s, i) => (
                      <div key={i} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 3 }}>{s.label}</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </>
      )}

      <style>{`
        .detail-hero-grid { }
        @media (max-width: 900px) {
          .detail-hero-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 1024px) {
          .detail-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </Layout>
  )
}

/* ── Reusable section wrapper ─────────────────────────────────────────────── */
const DetailSection = ({ title, children }) => (
  <div style={{
    background: '#fff', borderRadius: 18, border: '1px solid #e2e8f0',
    padding: '26px', marginBottom: 20,
    boxShadow: '0 2px 8px rgba(15,23,42,.04)',
  }}>
    <h3 style={{
      fontSize: '1rem', fontWeight: 700, color: '#0f172a',
      paddingBottom: 14, borderBottom: '1px solid #f1f5f9', marginBottom: 20,
      letterSpacing: '-.01em',
    }}>{title}</h3>
    {children}
  </div>
)

export default Detail



