import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { apiFetch } from '../lib/api';
import confetti from 'canvas-confetti';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  CreditCard, 
  Truck, 
  Lock, 
  Sparkles, 
  ArrowRight,
  Printer,
  Phone,
  Mail,
  MapPin,
  Banknote,
  QrCode,
  Building2,
  MessageCircle,
  AlertCircle,
  ExternalLink,
  User,
  Eye,
  EyeOff
} from 'lucide-react';

export const CheckoutModal = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    clearCart,
    cartSubtotal,
    cartTotal,
    discountAmount,
    shippingCost,
    appliedPromo,
    formatPrice,
    currentUser,
    authToken,
    customerLogin,
    customerRegister,
    isUserLoading,
    addToast
  } = useShop();

  const [step, setStep] = useState('form'); // 'form' | 'success'
  const [authGateMode, setAuthGateMode] = useState('login'); // 'login' | 'register'
  const [gateLoginForm, setGateLoginForm] = useState({ identifier: '', password: '' });
  const [gateRegisterForm, setGateRegisterForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Main Checkout Form Data
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
    paymentMethod: 'cod', // 'cod' | 'upi' | 'card' | 'netbanking'
    upiId: '',
    cardNumber: '',
    cardExp: '',
    cardCvc: '',
    netBankingBank: 'HDFC Bank'
  });

  const [orderData, setOrderData] = useState(null);
  const [whatsappInfo, setWhatsappInfo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Auto-fill from currentUser when logged in
  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || currentUser.name || '',
        email: prev.email || currentUser.email || '',
        phone: prev.phone || currentUser.phone || ''
      }));
    }
  }, [currentUser, isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Inline login from Checkout Auth Gate
  const handleGateLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await customerLogin(gateLoginForm.identifier, gateLoginForm.password);
    } catch (err) {
      setAuthError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  // Inline registration from Checkout Auth Gate
  const handleGateRegister = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!gateRegisterForm.email && !gateRegisterForm.phone) {
      setAuthError('Please provide an email address or phone number.');
      return;
    }

    if (gateRegisterForm.password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    try {
      await customerRegister(
        gateRegisterForm.name,
        gateRegisterForm.email,
        gateRegisterForm.phone,
        gateRegisterForm.password
      );
    } catch (err) {
      setAuthError(err.message || 'Registration failed.');
    }
  };

  // Final Order Submission
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutError('');

    if (!currentUser) {
      setCheckoutError('Please sign in with your phone or email to place an order.');
      return;
    }

    if (!formData.address.trim()) {
      setCheckoutError('Please enter your full delivery address.');
      return;
    }

    if (!formData.phone.trim()) {
      setCheckoutError('Please enter a contact phone number for delivery coordination.');
      return;
    }

    setIsProcessing(true);

    try {
      const payload = {
        customer: {
          name: formData.fullName || currentUser.name,
          phone: formData.phone || currentUser.phone,
          email: formData.email || currentUser.email,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country
        },
        items: cart.map(it => ({
          id: it.id,
          name: it.name,
          price: it.price,
          quantity: it.quantity,
          size: it.size,
          color: it.color,
          image: it.image
        })),
        shipping: {
          method: shippingCost === 0 ? 'Complimentary Express Insured Delivery' : 'Standard Insured Delivery',
          cost: shippingCost,
          address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.zip}, ${formData.country}`
        },
        payment: {
          method: formData.paymentMethod,
          details: {
            methodName: formData.paymentMethod === 'cod' 
              ? 'Cash on Delivery (COD)' 
              : formData.paymentMethod === 'upi' 
              ? `UPI (${formData.upiId || 'Direct QR'})` 
              : formData.paymentMethod === 'card' 
              ? 'Encrypted Card' 
              : `Net Banking (${formData.netBankingBank})`
          }
        },
        totals: {
          subtotal: cartSubtotal,
          discount: discountAmount,
          shipping: shippingCost,
          total: cartTotal,
          promoCode: appliedPromo?.code || null
        }
      };

      const res = await apiFetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || data.message || 'Failed to authorize and place order.');
      }

      setOrderData(data.order);
      setWhatsappInfo(data.whatsapp);
      setStep('success');

      // Trigger Celebration Confetti
      try {
        confetti({
          particleCount: 140,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#fbbf24', '#dbe4ee', '#ffffff', '#8b3fb0']
        });
      } catch (err) {
        // ignore
      }

      clearCart();
      addToast('Order placed successfully! WhatsApp alert dispatched.', 'success');

      // Attempt direct WhatsApp dispatch in new tab
      if (data.whatsapp?.directUrl) {
        try {
          const win = window.open(data.whatsapp.directUrl, '_blank');
          if (!win) {
            console.warn('Popup blocked, WhatsApp link available on screen.');
          }
        } catch {
          // ignore popup blockers
        }
      }
    } catch (err) {
      console.error('[Checkout Error]', err);
      setCheckoutError(err.message || 'An error occurred while finalizing your order.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setStep('form');
    setCheckoutError('');
  };

  return (
    <div className="modal-backdrop animate-fade-in" onClick={handleClose}>
      <div 
        className="checkout-modal-content glass-card animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="checkout-modal-header">
          <div className="checkout-title-row">
            <Lock size={18} color="var(--anime-cyan, #dbe4ee)" />
            <h3 className="checkout-title">
              {step === 'form' 
                ? (currentUser ? 'RADIANT ATELIER SECURE CHECKOUT' : 'AUTHENTICATION REQUIRED') 
                : 'ORDER CONFIRMED & NOTIFICATION SENT'}
            </h3>
          </div>
          <button 
            className="modal-close-btn"
            onClick={handleClose}
            aria-label="Close checkout"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── CASE 1: USER NOT LOGGED IN (AUTH GATE) ───────────────────── */}
        {!currentUser ? (
          <div className="checkout-auth-gate-wrap animate-fade-in">
            <div className="auth-gate-banner">
              <div className="gate-icon-box">
                <Lock size={32} color="var(--anime-cyan, #dbe4ee)" />
              </div>
              <h3 className="gate-title">SIGN IN TO PROCEED WITH YOUR ORDER</h3>
              <p className="gate-desc">
                For order tracking, warranty coverage, and instant dispatch updates, Radiant Wears requires customer authentication using your <strong>phone number</strong> or <strong>email</strong>.
              </p>
            </div>

            <div className="auth-gate-tabs">
              <button 
                type="button" 
                className={`auth-gate-tab ${authGateMode === 'login' ? 'active' : ''}`}
                onClick={() => { setAuthGateMode('login'); setAuthError(''); }}
              >
                SIGN IN WITH PHONE OR EMAIL
              </button>
              <button 
                type="button" 
                className={`auth-gate-tab ${authGateMode === 'register' ? 'active' : ''}`}
                onClick={() => { setAuthGateMode('register'); setAuthError(''); }}
              >
                CREATE NEW ACCOUNT
              </button>
            </div>

            {authError && (
              <div className="auth-error-alert animate-shake">
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            {authGateMode === 'login' ? (
              <form onSubmit={handleGateLogin} className="auth-gate-form">
                <div className="form-field">
                  <label>Email Address or Phone Number</label>
                  <div className="auth-input-wrapper">
                    <Phone size={16} className="auth-input-icon" />
                    <input 
                      type="text" 
                      required 
                      placeholder="+91 8160793312 or user@email.com"
                      value={gateLoginForm.identifier}
                      onChange={(e) => setGateLoginForm({ ...gateLoginForm, identifier: e.target.value })}
                      className="auth-input"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Password</label>
                  <div className="auth-input-wrapper">
                    <Lock size={16} className="auth-input-icon" />
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required 
                      placeholder="Enter password"
                      value={gateLoginForm.password}
                      onChange={(e) => setGateLoginForm({ ...gateLoginForm, password: e.target.value })}
                      className="auth-input"
                    />
                    <button 
                      type="button" 
                      className="auth-toggle-pwd"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex="-1"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isUserLoading}
                  className="btn btn-primary gate-submit-btn"
                >
                  <span>{isUserLoading ? 'VERIFYING...' : 'SIGN IN & CONTINUE TO CHECKOUT'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleGateRegister} className="auth-gate-form">
                <div className="form-field">
                  <label>Full Name</label>
                  <div className="auth-input-wrapper">
                    <User size={16} className="auth-input-icon" />
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. Rahul Sharma"
                      value={gateRegisterForm.name}
                      onChange={(e) => setGateRegisterForm({ ...gateRegisterForm, name: e.target.value })}
                      className="auth-input"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label>Phone Number (WhatsApp Updates)</label>
                    <div className="auth-input-wrapper">
                      <Phone size={16} className="auth-input-icon" />
                      <input 
                        type="tel" 
                        required 
                        placeholder="+91 8160793312"
                        value={gateRegisterForm.phone}
                        onChange={(e) => setGateRegisterForm({ ...gateRegisterForm, phone: e.target.value })}
                        className="auth-input"
                      />
                    </div>
                  </div>
                  <div className="form-field">
                    <label>Email Address</label>
                    <div className="auth-input-wrapper">
                      <Mail size={16} className="auth-input-icon" />
                      <input 
                        type="email" 
                        placeholder="user@example.com"
                        value={gateRegisterForm.email}
                        onChange={(e) => setGateRegisterForm({ ...gateRegisterForm, email: e.target.value })}
                        className="auth-input"
                      />
                    </div>
                  </div>
                </div>

                <div className="form-field">
                  <label>Password (Min 6 characters)</label>
                  <div className="auth-input-wrapper">
                    <Lock size={16} className="auth-input-icon" />
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      required 
                      placeholder="Create secure password"
                      value={gateRegisterForm.password}
                      onChange={(e) => setGateRegisterForm({ ...gateRegisterForm, password: e.target.value })}
                      className="auth-input"
                    />
                    <button 
                      type="button" 
                      className="auth-toggle-pwd"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex="-1"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isUserLoading}
                  className="btn btn-primary gate-submit-btn"
                >
                  <span>{isUserLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT & PROCEED'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        ) : step === 'form' ? (
          /* ── CASE 2: LOGGED IN USER CHECKOUT FORM ──────────────────────── */
          <form onSubmit={handlePlaceOrder} className="checkout-body-grid">
            
            {/* Left Column: Delivery Details & Payment */}
            <div className="checkout-form-col">
              
              {/* Authenticated Client Pill */}
              <div className="checkout-logged-banner">
                <div className="client-avatar-mini">
                  <User size={14} />
                </div>
                <div className="client-info-text">
                  <span>ORDERING AS: <strong>{currentUser.name}</strong></span>
                  <small>{currentUser.phone || currentUser.email}</small>
                </div>
                <span className="client-verified-tag">✓ VERIFIED</span>
              </div>

              {checkoutError && (
                <div className="auth-error-alert animate-shake">
                  <AlertCircle size={16} />
                  <span>{checkoutError}</span>
                </div>
              )}

              {/* 1. Contact & Customer Details */}
              <div className="form-section-block">
                <div className="section-header-title">
                  <Phone size={16} color="var(--anime-cyan, #dbe4ee)" />
                  <h4>1. Contact & Dispatch Verification</h4>
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label>Full Name *</label>
                    <input 
                      type="text" 
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder="Receiver's full name"
                    />
                  </div>

                  <div className="form-field">
                    <label>Mobile Number (For WhatsApp Updates) *</label>
                    <input 
                      type="tel" 
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder="e.g. +91 8160793312"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Email Address *</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="e.g. user@email.com"
                  />
                </div>
              </div>

              {/* 2. Shipping & Delivery Address */}
              <div className="form-section-block">
                <div className="section-header-title">
                  <MapPin size={16} color="var(--anime-cyan, #dbe4ee)" />
                  <h4>2. Delivery Address</h4>
                </div>

                <div className="form-field">
                  <label>Street Address, Flat / House No., Landmark *</label>
                  <input 
                    type="text" 
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Flat 402, Radiant Heights, MG Road"
                  />
                </div>

                <div className="form-row-3">
                  <div className="form-field">
                    <label>City *</label>
                    <input 
                      type="text" 
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Mumbai / Ahmedabad"
                    />
                  </div>
                  <div className="form-field">
                    <label>State *</label>
                    <input 
                      type="text" 
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Gujarat / Maharashtra"
                    />
                  </div>
                  <div className="form-field">
                    <label>PIN Code *</label>
                    <input 
                      type="text" 
                      name="zip"
                      value={formData.zip}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 380015"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Mode of Payment Selection */}
              <div className="form-section-block">
                <div className="section-header-title">
                  <CreditCard size={16} color="var(--anime-magenta, #f59e0b)" />
                  <h4>3. Mode of Payment</h4>
                </div>

                <div className="payment-options-grid">
                  {/* COD */}
                  <label className={`payment-card-option ${formData.paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="cod" 
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleChange}
                    />
                    <div className="payment-card-inner">
                      <Banknote size={22} className="payment-icon text-emerald" />
                      <div className="payment-info">
                        <strong>Cash on Delivery (COD)</strong>
                        <span>Pay in cash or UPI at your doorstep</span>
                      </div>
                    </div>
                  </label>

                  {/* UPI */}
                  <label className={`payment-card-option ${formData.paymentMethod === 'upi' ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="upi" 
                      checked={formData.paymentMethod === 'upi'}
                      onChange={handleChange}
                    />
                    <div className="payment-card-inner">
                      <QrCode size={22} className="payment-icon text-cyan" />
                      <div className="payment-info">
                        <strong>Instant UPI / QR Code</strong>
                        <span>GPay, PhonePe, Paytm, BHIM</span>
                      </div>
                    </div>
                  </label>

                  {/* Card */}
                  <label className={`payment-card-option ${formData.paymentMethod === 'card' ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="card" 
                      checked={formData.paymentMethod === 'card'}
                      onChange={handleChange}
                    />
                    <div className="payment-card-inner">
                      <CreditCard size={22} className="payment-icon text-gold" />
                      <div className="payment-info">
                        <strong>Credit / Debit Card</strong>
                        <span>Visa, MasterCard, RuPay</span>
                      </div>
                    </div>
                  </label>

                  {/* Net Banking */}
                  <label className={`payment-card-option ${formData.paymentMethod === 'netbanking' ? 'selected' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="netbanking" 
                      checked={formData.paymentMethod === 'netbanking'}
                      onChange={handleChange}
                    />
                    <div className="payment-card-inner">
                      <Building2 size={22} className="payment-icon text-purple" />
                      <div className="payment-info">
                        <strong>Net Banking</strong>
                        <span>All Major Indian Banks</span>
                      </div>
                    </div>
                  </label>
                </div>

                {/* Sub-fields depending on payment mode */}
                {formData.paymentMethod === 'upi' && (
                  <div className="payment-subpanel glass-card animate-fade-in">
                    <label>UPI ID (Optional - Instant QR generated upon delivery)</label>
                    <input 
                      type="text" 
                      name="upiId"
                      value={formData.upiId}
                      onChange={handleChange}
                      placeholder="e.g. mobile@upi or name@okhdfcbank"
                    />
                  </div>
                )}

                {formData.paymentMethod === 'card' && (
                  <div className="payment-subpanel glass-card animate-fade-in">
                    <div className="form-field">
                      <label>Card Number</label>
                      <input 
                        type="text" 
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        placeholder="4532 •••• •••• ••••"
                        maxLength="19"
                      />
                    </div>
                    <div className="form-row-2">
                      <div className="form-field">
                        <label>Expiry</label>
                        <input 
                          type="text" 
                          name="cardExp"
                          value={formData.cardExp}
                          onChange={handleChange}
                          placeholder="MM/YY"
                          maxLength="5"
                        />
                      </div>
                      <div className="form-field">
                        <label>CVV</label>
                        <input 
                          type="password" 
                          name="cardCvc"
                          value={formData.cardCvc}
                          onChange={handleChange}
                          placeholder="•••"
                          maxLength="4"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {formData.paymentMethod === 'netbanking' && (
                  <div className="payment-subpanel glass-card animate-fade-in">
                    <label>Select Bank</label>
                    <select 
                      name="netBankingBank"
                      value={formData.netBankingBank}
                      onChange={handleChange}
                      className="auth-input"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                className="btn btn-primary place-order-btn"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <span>AUTHORIZING & DISPATCHING ALERT...</span>
                ) : (
                  <>
                    <span>CONFIRM ORDER · {formatPrice(cartTotal)}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>

            {/* Right Column: Order Summary */}
            <div className="checkout-summary-col glass-card">
              <h4 className="summary-col-title">Order Breakdown</h4>

              <div className="checkout-items-preview">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="checkout-preview-item">
                    <img src={item.image} alt={item.name} className="checkout-thumb" />
                    <div className="checkout-thumb-details">
                      <strong className="item-title">{item.name}</strong>
                      <span className="item-variants">Qty {item.quantity} · {item.size} · {item.color}</span>
                      <span className="item-price">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="checkout-calc-list">
                <div className="calc-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="calc-row discount-text">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="calc-row">
                  <span>Express Insured Shipping</span>
                  <span>{shippingCost === 0 ? <strong style={{ color: 'var(--anime-emerald, #10b981)' }}>COMPLIMENTARY</strong> : formatPrice(shippingCost)}</span>
                </div>
                <div className="calc-row total-calc-row">
                  <span>Total Amount</span>
                  <span className="total-gold-price">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <div className="checkout-whatsapp-notice">
                <MessageCircle size={18} color="var(--anime-emerald, #10b981)" />
                <p>
                  Instant order confirmation will be dispatched to store owner at <strong>+91 8160793312</strong> via WhatsApp.
                </p>
              </div>

              <div className="checkout-guarantees">
                <div className="guarantee-item">
                  <Truck size={16} color="var(--accent-gold)" />
                  <span>Express courier dispatch with live tracking updates.</span>
                </div>
                <div className="guarantee-item">
                  <ShieldCheck size={16} color="var(--accent-gold)" />
                  <span>30-day effortless returns & lifetime craftsmanship guarantee.</span>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* ── CASE 3: SUCCESS SCREEN WITH WHATSAPP CONFIRMATION ─────────── */
          <div className="checkout-success-view animate-scale-up">
            <div className="success-icon-wrap">
              <CheckCircle2 size={64} color="var(--anime-emerald, #10b981)" />
            </div>

            <span className="success-eyebrow">ORDER CONFIRMED & REGISTERED</span>
            <h2 className="success-heading">THANK YOU FOR YOUR PATRONAGE</h2>
            <p className="success-subtext">
              Your order has been recorded in our database. White-glove preparation has begun at the Radiant Atelier.
            </p>

            {/* WhatsApp Notification Box */}
            <div className="whatsapp-confirmed-box glass-card animate-fade-in">
              <div className="wa-box-header">
                <div className="wa-icon-ring">
                  <MessageCircle size={24} color="#25D366" />
                </div>
                <div className="wa-box-text">
                  <h4>WHATSAPP ORDER NOTIFICATION TO STORE OWNER</h4>
                  <p>Target Number: <strong>+91 8160793312</strong></p>
                </div>
              </div>

              <p className="wa-box-desc">
                The complete order summary (items, customer details, shipping address, and payment mode) has been packaged for WhatsApp delivery.
              </p>

              {whatsappInfo?.directUrl && (
                <a 
                  href={whatsappInfo.directUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-whatsapp-direct"
                >
                  <MessageCircle size={18} />
                  <span>OPEN / RE-SEND IN WHATSAPP (+91 8160793312)</span>
                  <ExternalLink size={15} />
                </a>
              )}
            </div>

            {/* Receipt Summary */}
            <div className="order-receipt-card glass-card">
              <div className="receipt-header">
                <div>
                  <span className="receipt-label">ORDER REFERENCE</span>
                  <strong className="receipt-id text-radiant-gold">{orderData?.orderId || 'RW-CONFIRMED'}</strong>
                </div>
                <div>
                  <span className="receipt-label">PAYMENT MODE</span>
                  <strong className="receipt-date">{formData.paymentMethod.toUpperCase()}</strong>
                </div>
              </div>

              <div className="receipt-divider"></div>

              <div className="receipt-details-grid">
                <div>
                  <span className="receipt-label">DELIVERY DESTINATION</span>
                  <p><strong>{formData.fullName}</strong></p>
                  <p>{formData.address}</p>
                  <p>{formData.city}, {formData.state} - {formData.zip}</p>
                  <p>Contact: {formData.phone}</p>
                </div>
                <div>
                  <span className="receipt-label">ORDER UPDATES</span>
                  <p>Email: <strong>{formData.email}</strong></p>
                  <p>Phone: <strong>{formData.phone}</strong></p>
                  <p>Courier tracking link will be notified upon dispatch.</p>
                </div>
              </div>
            </div>

            <div className="success-actions-row">
              <button 
                className="btn btn-outline"
                onClick={() => window.print()}
              >
                <Printer size={16} />
                <span>PRINT RECEIPT</span>
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleClose}
              >
                <span>CONTINUE SHOPPING</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
