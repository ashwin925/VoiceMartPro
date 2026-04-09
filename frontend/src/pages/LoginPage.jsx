import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { GlassButton } from '../components/ui/GlassButton.jsx';
import { MicButton } from '../components/voice/MicButton.jsx';

export const LoginPage = ({
  mode,
  loginView,
  loginForm,
  loginActiveField,
  passwordVisible,
  onViewChange,
  onModeSelect,
  onVoiceShortcut,
  onFieldFocus,
  onPasswordVisibilityChange,
  onFieldChange,
  onSubmit,
  listening,
  voiceEnabled,
  feedback
}) => {
  const isSignUp = loginView === 'signup';
  const voiceMode = mode === 'mode2';
  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    if (loginActiveField === 'username') {
      usernameRef.current?.focus();
    }

    if (loginActiveField === 'email' && isSignUp) {
      emailRef.current?.focus();
    }

    if (loginActiveField === 'password') {
      passwordRef.current?.focus();
    }
  }, [isSignUp, loginActiveField]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.02fr_0.98fr]">
        <motion.section
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel relative overflow-hidden rounded-[2.75rem] p-8 md:p-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.2),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.16),transparent_30%)]" />
          <div className="relative">
            <div className="text-sm uppercase tracking-[0.4em] text-cyan-200">VoiceMartz</div>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-white md:text-6xl">
              A calm, voice-aware entrance into accessible shopping.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-200">
              Choose how you want to enter. New shoppers can sign up with username, email, and password. Returning shoppers can switch to sign in and continue with username and password.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <button
                onClick={() => onModeSelect('mode1')}
                className={`rounded-[2rem] border p-5 text-left transition ${
                  mode === 'mode1' ? 'border-cyan-300/70 bg-cyan-400/15' : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Normal Mode</div>
                <div className="mt-2 font-display text-2xl font-semibold text-white">Type freely</div>
                <p className="mt-3 text-sm leading-7 text-slate-200">
                  Use the keyboard and mouse like a standard sign-up or sign-in flow.
                </p>
              </button>
              <button
                onClick={() => onModeSelect('mode2')}
                className={`rounded-[2rem] border p-5 text-left transition ${
                  mode === 'mode2' ? 'border-cyan-300/70 bg-cyan-400/15' : 'border-white/10 bg-white/5'
                }`}
              >
                <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Voice Mode</div>
                <div className="mt-2 font-display text-2xl font-semibold text-white">Speak fields and commands</div>
                <p className="mt-3 text-sm leading-7 text-slate-200">
                  Use commands like username is, email is, password is, delete, change form, sign up, sign in, and refresh.
                </p>
              </button>
            </div>

            <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-200">
              <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">How voice entry works</div>
              <div className="mt-2">
                In voice mode, say a field command first, then speak the value. The system keeps typing into that field until you switch fields with another command.
              </div>
              <div className="mt-3 text-slate-100">
                Current target: {voiceMode ? (loginActiveField || 'None selected') : 'Voice mode not selected'}
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel rounded-[2.75rem] p-8 md:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Account Access</div>
              <div className="mt-2 font-display text-3xl font-semibold text-white">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </div>
              <div className="mt-2 text-sm text-slate-300">
                {isSignUp ? 'Sign up with username, email, and password.' : 'Sign in with username and password.'}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-slate-100">
                {voiceEnabled ? (listening ? 'Listening' : 'Standby') : 'Voice unavailable'}
              </div>
              <MicButton armed={listening} compact onClick={onVoiceShortcut} />
            </div>
          </div>

          <div className="mt-8 inline-flex rounded-full border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => onViewChange('signup')}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                isSignUp ? 'bg-cyan-400/20 text-white' : 'text-slate-300'
              }`}
            >
              Sign Up
            </button>
            <button
              onClick={() => onViewChange('signin')}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                !isSignUp ? 'bg-cyan-400/20 text-white' : 'text-slate-300'
              }`}
            >
              Sign In
            </button>
          </div>

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-100">
                {isSignUp ? 'Username' : 'Email'}
              </span>
              <input
                ref={usernameRef}
                value={isSignUp ? loginForm.username : loginForm.email}
                onFocus={() => onFieldFocus(isSignUp ? 'username' : 'email')}
                onChange={(event) => onFieldChange(isSignUp ? 'username' : 'email', event.target.value)}
                placeholder={isSignUp ? 'Say "username is" or type here' : 'Say "email is" or type here'}
                className={`w-full rounded-[1.25rem] border bg-slate-900/60 px-4 py-4 text-white outline-none transition placeholder:text-slate-400 ${
                  loginActiveField === (isSignUp ? 'username' : 'email') ? 'border-cyan-300/60 focus-ring' : 'border-white/10 focus:border-cyan-300/60'
                }`}
              />
            </label>

            {isSignUp ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-100">Email</span>
                <input
                  ref={emailRef}
                  type="email"
                  value={loginForm.email}
                  onFocus={() => onFieldFocus('email')}
                  onChange={(event) => onFieldChange('email', event.target.value)}
                  placeholder='Say "email is" or type here'
                  className={`w-full rounded-[1.25rem] border bg-slate-900/60 px-4 py-4 text-white outline-none transition placeholder:text-slate-400 ${
                    loginActiveField === 'email' ? 'border-cyan-300/60 focus-ring' : 'border-white/10 focus:border-cyan-300/60'
                  }`}
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-100">Password</span>
              <input
                ref={passwordRef}
                type={passwordVisible ? 'text' : 'password'}
                value={loginForm.password}
                onFocus={() => onFieldFocus('password')}
                onChange={(event) => onFieldChange('password', event.target.value.replace(/\s/g, ''))}
                placeholder='Say "password is" or type here'
                className={`w-full rounded-[1.25rem] border bg-slate-900/60 px-4 py-4 text-white outline-none transition placeholder:text-slate-400 ${
                  loginActiveField === 'password' ? 'border-cyan-300/60 focus-ring' : 'border-white/10 focus:border-cyan-300/60'
                }`}
              />
            </label>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <GlassButton onClick={onSubmit}>{isSignUp ? 'Sign Up' : 'Sign In'}</GlassButton>
            <button
              onClick={() => onPasswordVisibilityChange(!passwordVisible)}
              className="text-sm font-medium text-cyan-200 transition hover:text-cyan-100"
            >
              {passwordVisible ? 'Hide Password' : 'Show Password'}
            </button>
            <button
              onClick={() => onViewChange(isSignUp ? 'signin' : 'signup')}
              className="text-sm font-medium text-cyan-200 transition hover:text-cyan-100"
            >
              {isSignUp ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-200">
            <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Voice guidance</div>
            <div className="mt-2">
              Say {voiceMode ? '"username is", "email is", "password is", "delete", "remove", "show", "hide", "change form", "sign up", "sign in", or "refresh".' : '"voice mode" to begin hands-free input, or stay in normal mode and type.'}
            </div>
            <div className="mt-3 text-slate-100">{feedback}</div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};
