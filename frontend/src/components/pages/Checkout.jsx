import { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Layout from '../common/Layout';
import { apiUrl } from '../common/Config';
import { AuthContext } from '../context/Auth';
import toast from 'react-hot-toast';

/**
 * Stripe Checkout using window.Stripe (CDN).
 * Requires in index.html <head>:
 * <script src="https://js.stripe.com/v3/"></script>
 */

function Checkout() {
  const { id: courseId } = useParams();
  const { user }         = useContext(AuthContext);
  const navigate         = useNavigate();

  const [course, setCourse]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [method, setMethod]           = useState('stripe');
  const [step, setStep]               = useState('init'); 
  // step: 'init' | 'loading' | 'ready' | 'paying' | 'done'
  const [cardError, setCardError]     = useState('');
  const [zipPaying, setZipPaying]     = useState(false);
  const [freeLoading, setFreeLoading] = useState(false);

  // Keep stripe/elements/paymentElement all in one ref object
  const stripeState = useRef({
    stripe:   null,
    elements: null,
    element:  null,
    ready:    false,
  });

  const getToken = () => {
    const raw = localStorage.getItem('userInfoLms');
    return raw ? JSON.parse(raw).token : null;
  };

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };

  // ── Load course ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${apiUrl}/fetch-course/${courseId}`)
      .then(r => r.json())
      .then(d => { if (d.status === 200) setCourse(d.data); })
      .finally(() => setLoading(false));
  }, [courseId]);

  const isFree = !course?.price || parseFloat(course?.price) === 0;

  // ── Step 1: fetch clientSecret from backend ──────────────────────────────
  const initPayment = async () => {
    setStep('loading');
    setCardError('');

    try {
      const res  = await fetch(`${apiUrl}/payment/stripe/intent`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ course_id: courseId }),
      });
      const data = await res.json();

      if (data.status !== 200) {
        toast.error(data.message || 'Could not initialize payment.');
        setStep('init');
        return;
      }

      // Step 2: mount Stripe after DOM updates
      mountStripeElement(data.client_secret);

    } catch {
      toast.error('Network error. Please try again.');
      setStep('init');
    }
  };

  // ── Step 2: mount Stripe Payment Element ─────────────────────────────────
  const mountStripeElement = (clientSecret) => {
    if (!window.Stripe) {
      toast.error('Stripe.js not loaded. Add CDN script to index.html.');
      setStep('init');
      return;
    }

    const pk = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
    if (!pk || pk.includes('YOUR_KEY')) {
      toast.error('Set VITE_STRIPE_PUBLIC_KEY in frontend/.env');
      setStep('init');
      return;
    }

    const stripe   = window.Stripe(pk);
    const elements = stripe.elements({
      clientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary:    '#4f46e5',
          colorBackground: '#ffffff',
          colorText:       '#111827',
          borderRadius:    '8px',
          fontFamily:      'Inter, sans-serif',
        },
      },
    });

    // Store in ref — NOT state — so we always have latest instance
    stripeState.current.stripe   = stripe;
    stripeState.current.elements = elements;
    stripeState.current.ready    = false;

    // Use requestAnimationFrame to ensure DOM element exists before mounting
    const tryMount = (attempts = 0) => {
      const container = document.getElementById('stripe-payment-element');

      if (!container) {
        if (attempts < 20) {
          setTimeout(() => tryMount(attempts + 1), 100);
        } else {
          toast.error('Could not find payment form container.');
          setStep('init');
        }
        return;
      }

      // Clear any previous mount
      container.innerHTML = '';

      const paymentEl = elements.create('payment', { layout: 'tabs' });

      paymentEl.on('ready', () => {
        stripeState.current.ready = true;
        setStep('ready'); // triggers re-render to show Pay button
      });

      paymentEl.on('change', (e) => {
        setCardError(e.error ? e.error.message : '');
      });

      paymentEl.mount('#stripe-payment-element');
      stripeState.current.element = paymentEl;
    };

    // Set step to 'mounting' first so the div renders, then mount
    setStep('mounting');
    // Give React one tick to render the container div
    setTimeout(() => tryMount(), 50);
  };

  // ── Step 3: confirm payment ───────────────────────────────────────────────
  const handlePay = async (e) => {
    e.preventDefault();

    const { stripe, elements, ready } = stripeState.current;

    if (!stripe || !elements || !ready) {
      toast.error('Payment form is not ready yet. Please wait a moment.');
      return;
    }

    setStep('paying');
    setCardError('');

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment/result?method=stripe&course_id=${courseId}`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setCardError(error.message);
        toast.error(error.message);
        setStep('ready');
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        const res  = await fetch(`${apiUrl}/payment/stripe/confirm`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            payment_intent_id: paymentIntent.id,
            course_id: courseId,
          }),
        });
        const data = await res.json();

        if (data.status === 200) {
          setStep('done');
          toast.success('Payment successful! You are now enrolled. 🎉');
          navigate(`/account/watch-course/${courseId}`);
        } else {
          toast.error(data.message || 'Enrollment failed after payment.');
          setStep('ready');
        }
      } else {
        toast.error(`Unexpected payment status: ${paymentIntent?.status}`);
        setStep('ready');
      }

    } catch (err) {
      const msg = err?.message || 'Payment failed. Please try again.';
      setCardError(msg);
      toast.error(msg);
      setStep('ready');
    }
  };

  // ── Free enroll ──────────────────────────────────────────────────────────
  const handleFreeEnroll = async () => {
    setFreeLoading(true);
    try {
      const res  = await fetch(`${apiUrl}/payment/enroll-free`, {
        method: 'POST', headers,
        body: JSON.stringify({ course_id: courseId }),
      });
      const data = await res.json();
      if (data.status === 200 || data.status === 409) {
        toast.success('Enrolled successfully!');
        navigate(`/account/watch-course/${courseId}`);
      } else {
        toast.error(data.message || 'Enrollment failed.');
      }
    } finally { setFreeLoading(false); }
  };

  // ── Zip pay ──────────────────────────────────────────────────────────────
  const handleZipPay = async () => {
    setZipPaying(true);
    try {
      const res  = await fetch(`${apiUrl}/payment/zip/create`, {
        method: 'POST', headers,
        body: JSON.stringify({ course_id: courseId }),
      });
      const data = await res.json();
      if (data.status === 200 && data.redirect_url) {
        window.location.href = data.redirect_url;
      } else {
        toast.error(data.message || 'Zip payment unavailable. Please use card payment.');
      }
    } finally { setZipPaying(false); }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) return (
    <Layout>
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spinner size={40} />
        <p style={{ color: '#9ca3af', marginTop: 16 }}>Loading course…</p>
      </div>
    </Layout>
  );

  if (!course) return (
    <Layout>
      <div style={{ textAlign: 'center', padding: 80 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
        <h3 style={{ marginBottom: 16 }}>Course not found</h3>
        <Link to="/courses" style={S.btnPrimary}>Browse Courses</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <style>{`@keyframes co-spin{to{transform:rotate(360deg)}}`}</style>

      <div style={{ background: '#f9fafb', minHeight: '80vh', padding: '40px 0' }}>
        <div className="container">

          {/* Breadcrumb */}
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 24, display: 'flex', gap: 6, alignItems: 'center' }}>
            <Link to="/" style={{ color: '#4f46e5' }}>Home</Link>
            <span>/</span>
            <Link to={`/detail/${course.id}`} style={{ color: '#4f46e5' }}>
              {course.title?.slice(0, 30)}{course.title?.length > 30 ? '…' : ''}
            </Link>
            <span>/</span>
            <span>Checkout</span>
          </div>

          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 32, color: '#111827' }}>
            {isFree ? '🎓 Free Enrollment' : '🛒 Complete Your Purchase'}
          </h1>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0,1fr) 360px',
            gap: 28, alignItems: 'start',
          }}>

            {/* ── Left ─────────────────────────────────────────────────── */}
            <div>

              {/* FREE */}
              {isFree && (
                <div style={{ ...S.card, textAlign: 'center', padding: 48 }}>
                  <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
                  <h2 style={{ fontWeight: 800, marginBottom: 8 }}>This course is free!</h2>
                  <p style={{ color: '#6b7280', marginBottom: 28 }}>
                    Enroll now and start learning immediately.
                  </p>
                  <button onClick={handleFreeEnroll} disabled={freeLoading}
                    style={{ ...S.btnPrimary, padding: '13px 36px', fontSize: 16 }}>
                    {freeLoading ? 'Enrolling…' : '🎓 Enroll for Free'}
                  </button>
                </div>
              )}

              {/* PAID */}
              {!isFree && (
                <div style={S.card}>

                  {/* Method tabs */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid #f3f4f6' }}>
                    {[
                      { id: 'stripe', icon: '💳', label: 'Card Payment' },
                      { id: 'zip',    icon: '🛍️', label: 'Buy Now Pay Later' },
                    ].map(tab => (
                      <button key={tab.id}
                        onClick={() => {
                          if (tab.id !== method) {
                            setMethod(tab.id);
                            // Reset Stripe state when switching tabs
                            if (tab.id === 'stripe') {
                              stripeState.current = { stripe: null, elements: null, element: null, ready: false };
                              setStep('init');
                            }
                          }
                        }}
                        style={{
                          padding: '18px 16px', border: 'none',
                          background: method === tab.id ? '#f5f3ff' : '#fff',
                          color: method === tab.id ? '#4f46e5' : '#6b7280',
                          borderBottom: `2px solid ${method === tab.id ? '#4f46e5' : 'transparent'}`,
                          fontWeight: method === tab.id ? 700 : 500,
                          fontSize: 14, cursor: 'pointer', fontFamily: 'inherit',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                          transition: 'all .15s',
                        }}>
                        <span style={{ fontSize: 18 }}>{tab.icon}</span>
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ padding: 28 }}>

                    {/* STRIPE TAB */}
                    {method === 'stripe' && (
                      <form onSubmit={handlePay}>
                        <h3 style={{ fontWeight: 700, marginBottom: 20, color: '#111827' }}>
                          Enter Card Details
                        </h3>

                        {/* STEP: init — show Load button */}
                        {step === 'init' && (
                          <div style={{ textAlign: 'center', padding: '32px 0' }}>
                            <div style={{ fontSize: 40, marginBottom: 16 }}>🔐</div>
                            <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 14 }}>
                              Click below to open the secure payment form.
                            </p>
                            <button type="button" onClick={initPayment} style={S.btnPrimary}>
                              Load Secure Payment Form
                            </button>
                          </div>
                        )}

                        {/* STEP: loading — spinner */}
                        {step === 'loading' && (
                          <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <Spinner size={36} />
                            <p style={{ color: '#9ca3af', marginTop: 14, fontSize: 14 }}>
                              Preparing secure payment form…
                            </p>
                          </div>
                        )}

                        {/* STEP: mounting / ready / paying — show the Stripe container */}
                        {/* IMPORTANT: this div must always be in the DOM once mounting starts */}
                        <div style={{
                          display: ['mounting','ready','paying','done'].includes(step) ? 'block' : 'none',
                        }}>
                          {/* Spinner overlay while element mounts */}
                          {step === 'mounting' && (
                            <div style={{ textAlign: 'center', padding: '32px 0' }}>
                              <Spinner size={36} />
                              <p style={{ color: '#9ca3af', marginTop: 14, fontSize: 14 }}>
                                Loading card form…
                              </p>
                            </div>
                          )}

                          {/* Stripe injects the card UI here */}
                          <div
                            id="stripe-payment-element"
                            style={{
                              display: step === 'ready' || step === 'paying' ? 'block' : 'none',
                              border: '1.5px solid #e5e7eb',
                              borderRadius: 10,
                              padding: 16,
                              marginBottom: 16,
                              background: '#fff',
                              minHeight: 56,
                            }}
                          />

                          {/* Card error */}
                          {cardError && (
                            <div style={{
                              background: '#fee2e2', color: '#991b1b',
                              borderRadius: 8, padding: '10px 14px',
                              fontSize: 13, marginBottom: 16,
                              display: 'flex', alignItems: 'center', gap: 8,
                            }}>
                              ❌ {cardError}
                            </div>
                          )}

                          {/* Pay button — only when ready or paying */}
                          {(step === 'ready' || step === 'paying') && (
                            <button
                              type="submit"
                              disabled={step === 'paying'}
                              style={{
                                ...S.btnPrimary,
                                width: '100%', fontSize: 16, padding: '14px',
                                opacity: step === 'paying' ? .75 : 1,
                                cursor: step === 'paying' ? 'not-allowed' : 'pointer',
                              }}
                            >
                              {step === 'paying' ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                                  <Spinner size={18} borderWidth={2} color="rgba(255,255,255,.4)" topColor="#fff" />
                                  Processing payment…
                                </span>
                              ) : `💳 Pay $${course.price}`}
                            </button>
                          )}
                        </div>

                        <p style={{ textAlign: 'center', fontSize: 12, color: '#9ca3af', marginTop: 14 }}>
                          🔒 Secured by Stripe — we never store your card details
                        </p>
                      </form>
                    )}

                    {/* ZIP TAB */}
                    {method === 'zip' && (
                      <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: 52, marginBottom: 16 }}>🛍️</div>
                        <h3 style={{ fontWeight: 700, marginBottom: 10 }}>Buy Now, Pay Later</h3>
                        <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 14, lineHeight: 1.6 }}>
                          Split your <strong>${course.price}</strong> into easy instalments.
                          You'll be redirected to Zip to complete your purchase.
                        </p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
                          {['No interest', 'Quick approval', 'Pay over time'].map(f => (
                            <span key={f} style={{
                              fontSize: 12, color: '#4f46e5', background: '#eef2ff',
                              padding: '4px 12px', borderRadius: 20, fontWeight: 600,
                            }}>✓ {f}</span>
                          ))}
                        </div>
                        <button
                          onClick={handleZipPay}
                          disabled={zipPaying}
                          style={{
                            ...S.btnPrimary,
                            width: '100%', background: '#111827',
                            opacity: zipPaying ? .7 : 1,
                          }}
                        >
                          {zipPaying ? 'Redirecting to Zip…' : `Pay $${course.price} with Zip`}
                        </button>
                        <p style={{ color: '#9ca3af', fontSize: 12, marginTop: 12 }}>
                          🔒 Powered by Zip Co
                        </p>
                      </div>
                    )}

                  </div>
                </div>
              )}
            </div>

            {/* ── Right: Order summary ──────────────────────────────────── */}
            <div style={{ ...S.card, padding: 24, position: 'sticky', top: 90 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Order Summary</h3>

              {course.course_small_image && (
                <img
                  src={course.course_small_image}
                  alt={course.title}
                  style={{ width: '100%', borderRadius: 10, marginBottom: 14, maxHeight: 160, objectFit: 'cover' }}
                />
              )}

              <h4 style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, lineHeight: 1.4 }}>
                {course.title}
              </h4>
              {course.user?.name && (
                <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>by {course.user.name}</p>
              )}

              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 14 }}>
                {course.cross_price && (
                  <>
                    <Row label="Original" value={<s style={{ color: '#9ca3af' }}>${course.cross_price}</s>} />
                    <Row
                      label={<span style={{ color: '#10b981' }}>Discount</span>}
                      value={
                        <span style={{ color: '#10b981', fontWeight: 600 }}>
                          -${(parseFloat(course.cross_price) - parseFloat(course.price)).toFixed(2)}
                        </span>
                      }
                    />
                  </>
                )}
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  paddingTop: 12, borderTop: '1px solid #e5e7eb',
                  fontWeight: 800, fontSize: 20, marginTop: 8,
                }}>
                  <span>Total</span>
                  <span style={{ color: '#4f46e5' }}>{isFree ? 'Free' : `$${course.price}`}</span>
                </div>
              </div>

              <div style={{ marginTop: 20, padding: '14px 16px', background: '#f9fafb', borderRadius: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: '#374151' }}>
                  What's included:
                </div>
                {[
                  '♾️ Full lifetime access',
                  '📱 Mobile & desktop access',
                  '🏆 Certificate of completion',
                  '💬 Community support',
                ].map(item => (
                  <div key={item} style={{ fontSize: 13, color: '#4b5563', padding: '3px 0' }}>{item}</div>
                ))}
              </div>

              <p style={{ textAlign: 'center', fontSize: 12, color: '#9ca3af', marginTop: 16 }}>
                🔒 30-day money-back guarantee
              </p>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────
const Spinner = ({ size = 32, borderWidth = 3, color = '#e5e7eb', topColor = '#4f46e5' }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    border: `${borderWidth}px solid ${color}`,
    borderTopColor: topColor,
    animation: 'co-spin .7s linear infinite',
    margin: '0 auto', display: 'block', flexShrink: 0,
  }} />
);

const Row = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
    <span style={{ color: '#6b7280' }}>{label}</span>
    <span>{value}</span>
  </div>
);

// ── Shared styles ─────────────────────────────────────────────────────────────
const S = {
  btnPrimary: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '12px 28px', background: '#4f46e5', color: '#fff',
    border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 15,
    cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity .15s',
  },
  card: {
    background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb',
    boxShadow: '0 2px 12px rgba(0,0,0,.06)', overflow: 'hidden',
  },
};

export default Checkout;