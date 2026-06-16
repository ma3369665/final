import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { RiFlashlightFill, RiMailLine, RiLockPasswordLine, RiEyeLine, RiGoogleFill } from 'react-icons/ri';
import { useAuthStore } from '../store/useAuthStore';

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function SigninPage() {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const isLoading = useAuthStore(state => state.isLoading);
  const authError = useAuthStore(state => state.error);

  const { handleSubmit, register, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onLogin(data) {
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="h-full flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto" style={{ background: '#0b1012', backgroundImage: 'linear-gradient(rgba(32,212,137,0.04) 1px, transparent 1px),linear-gradient(90deg, rgba(32,212,137,0.04) 1px, transparent 1px)', backgroundSize: '36px 36px' }}>
      <div style={{ position: 'fixed', top: '20%', left: '30%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(32,212,137,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '20%', right: '25%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,215,0,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div className="relative w-full max-w-md rounded-2xl" style={{ padding: '1.5px', background: 'linear-gradient(145deg, #20d489 0%, #c8a800 45%, #20d489 100%)', boxShadow: '0 0 50px rgba(32,212,137,0.3), 0 0 100px rgba(255,215,0,0.12)' }}>
        <div className="rounded-2xl px-8 py-10" style={{ background: 'rgba(10, 16, 11, 0.98)' }}>
          <div className="flex items-center gap-3 mb-8 group cursor-default">
            <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-[#20d489]/20 blur-xl rounded-full group-hover:bg-[#20d489]/40 transition-all duration-500"></div>
                <img src="/logo.png" alt="Growgress Logo" className="w-10 h-10 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" />
            </div>
            <span className="bg-gradient-to-r from-[#20d489] to-emerald-300 bg-clip-text text-transparent font-heading font-bold text-xl tracking-tight drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(32,212,137,0.5)] transition-all duration-500">Growgress</span>
          </div>
          <h2 style={{ color: '#ffffff', fontSize: '28px', fontWeight: 700, marginBottom: '6px' }}>Welcome Back, Leader.</h2>
          <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: '14px', marginBottom: '24px' }}>Sign in to access your dashboard.</p>
          
          {authError && <div style={{ background: 'rgba(255,68,68,0.1)', color: '#ff4444', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', border: '1px solid rgba(255,68,68,0.2)' }}>{authError}</div>}
  
          <form onSubmit={handleSubmit(onLogin)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '11px', background: 'rgba(255,255,255,0.03)', padding: '0 16px', height: '52px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <RiMailLine style={{ color: 'rgba(255,255,255,0.25)', fontSize: '16px', flexShrink: 0 }} />
                <input {...register('email')} type="email" placeholder="leader@growgress.com" style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#ffffff', fontSize: '14px' }} />
              </div>
              {errors.email && <p style={{ color: '#ff4444', fontSize: '11px', marginTop: '4px', paddingLeft: '4px' }}>{errors.email.message}</p>}
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '11px', background: 'rgba(10, 16, 11, 0.98)', padding: '0 16px', height: '52px', border: '1px solid #20d489' }}>
                <RiLockPasswordLine style={{ color: '#20d489', fontSize: '16px', flexShrink: 0 }} />
                <input {...register('password')} type="password" placeholder="Enter your password" style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#ffffff', fontSize: '14px' }} />
                <RiEyeLine style={{ color: 'rgba(255,255,255,0.25)', fontSize: '16px', cursor: 'pointer', flexShrink: 0 }} />
              </div>
              {errors.password && <p style={{ color: '#ff4444', fontSize: '11px', marginTop: '4px', paddingLeft: '4px' }}>{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={isLoading} style={{ width: '100%', height: '52px', borderRadius: '12px', border: 'none', background: '#20d489', color: '#0e1115', fontSize: '15px', fontWeight: 700, letterSpacing: '0.04em', cursor: isLoading ? 'wait' : 'pointer', boxShadow: '0 0 20px rgba(32,212,137,0.4)', transition: 'all 0.2s', opacity: isLoading ? 0.7 : 1 }} 
              onMouseEnter={(e) => { if(!isLoading) { e.target.style.background = '#20d489'; e.target.style.boxShadow = '0 0 30px rgba(32,212,137,0.6)'; e.target.style.transform = 'scale(1.02)' } }}
              onMouseLeave={(e) => { if(!isLoading) { e.target.style.background = '#20d489'; e.target.style.boxShadow = '0 0 20px rgba(32,212,137,0.4)'; e.target.style.transform = 'scale(1)' } }}>
              {isLoading ? 'Signing In...' : 'Sign In'}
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
            Sign in with Google
          </button>
  
          <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.3)', marginTop: '24px' }}>
            Don't have an account? <Link to="/signup" style={{ color: '#20d489', fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
          </p>
          <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.3)', marginTop: '12px' }}>
            Back to <Link to="/" style={{ color: '#20d489', fontWeight: 600, textDecoration: 'none' }}>Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
