import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from '../validation/registerValidation';
import { Link, useNavigate } from 'react-router-dom';
import {
  RiUserLine, RiMailLine, RiLockPasswordLine,
  RiEyeLine, RiEyeOffLine, RiCalendarLine,
  RiUserSmileLine, RiBriefcaseLine, RiUserStarLine,
  RiFlashlightFill, RiGoogleFill, RiArrowDownSLine
} from 'react-icons/ri';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

const CustomSelect = ({ options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative flex-1" ref={ref}>
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-[54px] flex items-center justify-between px-3 bg-white/5 border border-white/10 rounded-xl hover:border-[var(--color-brand-primary)]/50 transition-all text-sm font-semibold shadow-sm focus:outline-none focus:border-[var(--color-brand-primary)]"
      >
        <span className={value ? "text-white" : "text-white/40"}>
          {value ? options.find(o => o.value === value)?.label : placeholder}
        </span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} className="text-white/40">
          <RiArrowDownSLine size={18} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 max-h-48 overflow-y-auto bg-[#18181A] border border-white/10 rounded-xl shadow-2xl custom-scrollbar"
          >
            {options.map(opt => (
              <div 
                key={opt.value}
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className={`px-4 py-3 text-sm cursor-pointer transition-colors ${value === opt.value ? 'text-[var(--color-brand-primary)] bg-[var(--color-brand-primary)]/10 font-bold' : 'text-white/80 hover:bg-white/10'}`}
              >
                {opt.label}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [mode, setMode] = useState('professional');

  const [bMonth, setBMonth] = useState('');
  const [bDay, setBDay] = useState('');
  const [bYear, setBYear] = useState('');

  const registerUser = useAuthStore(state => state.register);
  const isLoading = useAuthStore(state => state.isLoading);
  const authError = useAuthStore(state => state.error);

  const { handleSubmit, register, setValue, formState: { errors } } = useForm({
    defaultValues: { name: "", email: "", password: "", rePassword: "", dateOfBirth: "", gender: "" },
    resolver: zodResolver(registerSchema)
  });

  useEffect(() => {
    if (bMonth && bDay && bYear) {
      setValue('dateOfBirth', `${bYear}-${bMonth.padStart(2, '0')}-${bDay.padStart(2, '0')}`, { shouldValidate: true });
    }
  }, [bMonth, bDay, bYear, setValue]);

  async function signup(registerData) {
    try {
      // Pass 'mode' as well
      await registerUser({ ...registerData, mode });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  }

  const inputBox = () => ({ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '10px', height: '50px', padding: '0 14px', border: '1px solid rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.04)', transition: 'border-color 0.2s' });
  const iconSt = (active) => ({ color: active ? '#39ff14' : 'rgba(255,255,255,0.25)', fontSize: '16px', flexShrink: 0, display: 'flex', alignItems: 'center' });
  const inputField = { flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '13px', width: '100%' };
  const eyeBtn = { background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.25)', fontSize: '16px', display: 'flex', alignItems: 'center' };
  const errorText = { color: '#ff4444', fontSize: '11px', marginTop: '3px', paddingLeft: '4px' };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => ({ value: String(currentYear - i), label: String(currentYear - i) }));
  const months = [
    { value: '1', label: 'Jan' }, { value: '2', label: 'Feb' }, { value: '3', label: 'Mar' },
    { value: '4', label: 'Apr' }, { value: '5', label: 'May' }, { value: '6', label: 'Jun' },
    { value: '7', label: 'Jul' }, { value: '8', label: 'Aug' }, { value: '9', label: 'Sep' },
    { value: '10', label: 'Oct' }, { value: '11', label: 'Nov' }, { value: '12', label: 'Dec' }
  ];
  const daysInMonth = bMonth ? new Date(bYear || currentYear, parseInt(bMonth), 0).getDate() : 31;
  const days = Array.from({ length: daysInMonth }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));

  return (
    <div className="h-full flex items-center justify-center p-4 sm:p-6 overflow-y-auto" style={{ background: '#0b1012', backgroundImage: 'linear-gradient(rgba(32,212,137,0.04) 1px, transparent 1px),linear-gradient(90deg, rgba(32,212,137,0.04) 1px, transparent 1px)', backgroundSize: '36px 36px' }}>
      <div className="relative w-full max-w-lg rounded-2xl" style={{ padding: '1.5px', background: 'linear-gradient(145deg, #20d489 0%, #c8a800 50%, #20d489 100%)', boxShadow: '0 0 50px rgba(32,212,137,0.25), 0 0 100px rgba(255,215,0,0.1)' }}>
        <div className="rounded-2xl px-8 py-8" style={{ background: 'rgba(10,16,11,0.98)' }}>
          <div className="flex items-center justify-center gap-2.5 mb-2 group cursor-default">
            <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-[#20d489]/20 blur-xl rounded-full group-hover:bg-[#20d489]/40 transition-all duration-500"></div>
                <img src="/logo.png" alt="Growgress Logo" className="w-9 h-9 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" />
            </div>
            <span className="bg-gradient-to-r from-[#20d489] to-emerald-300 bg-clip-text text-transparent font-heading font-bold text-lg tracking-tight drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(32,212,137,0.5)] transition-all duration-500">Growgress</span>
          </div>
          <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: 700, textAlign: 'center', marginBottom: '4px' }}>Create an Account</h2>
          <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: '13px', textAlign: 'center', marginBottom: '16px' }}>Start your growth journey</p>
          
          {authError && <div style={{ background: 'rgba(255,68,68,0.1)', color: '#ff4444', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', border: '1px solid rgba(255,68,68,0.2)' }}>{authError}</div>}
  
          <form onSubmit={handleSubmit(signup)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div><div style={inputBox(false)}><span style={iconSt(false)}><RiUserLine /></span><input {...register('name')} type="text" placeholder="Full Name" className="placeholder-gray-600" style={inputField} /></div>{errors.name && <p style={errorText}>{errors.name.message}</p>}</div>
            <div><div style={inputBox(false)}><span style={iconSt(false)}><RiMailLine /></span><input {...register('email')} type="email" placeholder="Email" className="placeholder-gray-600" style={inputField} /></div>{errors.email && <p style={errorText}>{errors.email.message}</p>}</div>
            <div><div style={inputBox(false)}><span style={iconSt(false)}><RiLockPasswordLine /></span><input {...register('password')} type={showPassword ? 'text' : 'password'} placeholder="Password" className="placeholder-gray-600" style={inputField} /><button type="button" style={eyeBtn} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <RiEyeLine /> : <RiEyeOffLine />}</button></div>{errors.password && <p style={errorText}>{errors.password.message}</p>}</div>
            <div><div style={inputBox(false)}><span style={iconSt(false)}><RiLockPasswordLine /></span><input {...register('rePassword')} type={showConfirm ? 'text' : 'password'} placeholder="Confirm Password" className="placeholder-gray-600" style={inputField} /><button type="button" style={eyeBtn} onClick={() => setShowConfirm(!showConfirm)}>{showConfirm ? <RiEyeLine /> : <RiEyeOffLine />}</button></div>{errors.rePassword && <p style={errorText}>{errors.rePassword.message}</p>}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginTop: '4px', marginBottom: '4px' }}>
              <div>
                <div className="relative pt-2 pb-1">
                  <div className="absolute left-2 text-[10px] uppercase font-bold text-[var(--color-brand-primary)] -top-1 bg-[#0b1012] px-1.5 rounded pointer-events-none z-10">Date of Birth</div>
                  <div className="flex gap-2 relative z-20">
                    <CustomSelect options={months} value={bMonth} onChange={setBMonth} placeholder="Month" />
                    <CustomSelect options={days} value={bDay} onChange={setBDay} placeholder="Day" />
                    <CustomSelect options={years} value={bYear} onChange={setBYear} placeholder="Year" />
                  </div>
                </div>
                {errors.dateOfBirth && <p style={errorText}>{errors.dateOfBirth.message}</p>}
              </div>
              
              <div>
                <div className="relative pt-2 pb-1">
                  <div className="absolute left-2 text-[10px] uppercase font-bold text-white/50 -top-1 bg-[#0b1012] px-1.5 rounded pointer-events-none z-10">Gender Identity</div>
                  <div className="flex gap-2">
                    {['male', 'female'].map(g => (
                      <label key={g} className="flex-1 cursor-pointer">
                        <input type="radio" value={g} {...register('gender')} className="hidden peer" />
                        <div className="text-center py-3 px-2 rounded-xl text-sm font-semibold text-white/50 border border-white/10 peer-checked:bg-[var(--color-brand-primary)]/10 peer-checked:text-[var(--color-brand-primary)] peer-checked:border-[var(--color-brand-primary)] hover:border-white/20 transition-all">
                          {g.charAt(0).toUpperCase() + g.slice(1)}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                {errors.gender && <p style={errorText}>{errors.gender.message}</p>}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button type="button" onClick={() => setMode('professional')} style={{ borderRadius: '12px', padding: '16px 12px', cursor: 'pointer', textAlign: 'center', border: mode === 'professional' ? '1px solid #20d489' : '1px solid rgba(255,255,255,0.1)', background: mode === 'professional' ? 'rgba(32,212,137,0.07)' : 'rgba(255,255,255,0.02)' }}><RiBriefcaseLine style={{ color: mode === 'professional' ? '#20d489' : 'rgba(255,255,255,0.3)', fontSize: '22px', marginBottom: '6px' }} /></button>
              <button type="button" onClick={() => setMode('advisor')} style={{ borderRadius: '12px', padding: '16px 12px', cursor: 'pointer', textAlign: 'center', border: mode === 'advisor' ? '1px solid #c8a800' : '1px solid rgba(255,255,255,0.1)', background: mode === 'advisor' ? 'rgba(200,168,0,0.08)' : 'rgba(255,255,255,0.02)' }}><RiUserStarLine style={{ color: mode === 'advisor' ? '#ffd700' : 'rgba(255,255,255,0.3)', fontSize: '22px', marginBottom: '6px' }} /></button>
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              style={{ 
                marginTop: '8px', 
                width: '100%', 
                height: '52px', 
                borderRadius: '12px', 
                border: 'none', 
                background: '#20d489', 
                color: '#0e1115', 
                fontSize: '15px', 
                fontWeight: 700, 
                letterSpacing: '0.04em', 
                cursor: isLoading ? 'wait' : 'pointer',
                boxShadow: '0 0 20px rgba(32,212,137,0.4)',
                transition: 'all 0.2s',
                opacity: isLoading ? 0.7 : 1
              }}
              onMouseEnter={(e) => { 
                if(!isLoading) {
                  e.target.style.background = '#20d489'; 
                  e.target.style.boxShadow = '0 0 30px rgba(32,212,137,0.6)'; 
                  e.target.style.transform = 'scale(1.02)' 
                }
              }}
              onMouseLeave={(e) => { 
                if(!isLoading) {
                  e.target.style.background = '#20d489'; 
                  e.target.style.boxShadow = '0 0 20px rgba(32,212,137,0.4)'; 
                  e.target.style.transform = 'scale(1)' 
                }
              }}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
  
          <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', gap: '12px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>or continue with</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
          </div>

          <button 
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{ 
              width: '100%', 
              height: '52px', 
              borderRadius: '12px', 
              border: '1px solid rgba(255,255,255,0.1)', 
              background: 'rgba(255,255,255,0.03)', 
              color: '#ffffff', 
              fontSize: '14px', 
              fontWeight: 600, 
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '10px',
              transition: 'all 0.2s' 
            }}
            onMouseEnter={(e) => { e.target.style.background = 'rgba(255,255,255,0.06)' }}
            onMouseLeave={(e) => { e.target.style.background = 'rgba(255,255,255,0.03)' }}
          >
            <RiGoogleFill style={{ fontSize: '20px', color: '#DB4437' }} />
            Sign up with Google
          </button>
  
          <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.3)', marginTop: '24px' }}>
            Have an account? <Link to="/signin" style={{ color: '#20d489', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
