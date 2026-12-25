import React, { useState } from 'react';

import { EyeIcon, EyeOffIcon } from './Icons';
import AuthPreview from './AuthPreview';
import Logo from './Logo';
import { authenticate } from '../lib/session';

const initialForm = { fullName: '', username: '', phoneNumber: '', avatarURL: '', password: '', confirmPassword: '' };

const Field = ({ label, hint, name, error, children, ...props }) => (
    <div className="field">
        <label htmlFor={name}>{label}</label>
        <div className="field-control">
            <input
                id={name}
                name={name}
                aria-invalid={!!error}
                aria-describedby={error || hint ? `${name}-note` : undefined}
                {...props}
            />
            {children}
        </div>
        {(error || hint) && <p id={`${name}-note`} className={error ? 'field-error' : 'field-hint'}>{error || hint}</p>}
    </div>
);

const Auth = ({ onAuthenticated }) => {
    const [form, setForm] = useState(initialForm);
    const [isSignup, setIsSignup] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [mismatch, setMismatch] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const bind = (name) => ({
        name,
        value: form[name],
        onChange: (event) => {
            setForm({ ...form, [name]: event.target.value });
            setMismatch(false);
            setError('');
        },
    });

    const switchMode = () => {
        setIsSignup(!isSignup);
        setMismatch(false);
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSignup && form.password !== form.confirmPassword) {
            setMismatch(true);
            document.getElementById('confirmPassword').focus();
            return;
        }

        setBusy(true);
        setError('');

        try {
            onAuthenticated(await authenticate({
                ...form,
                fullName: form.fullName.trim(),
                username: form.username.trim(),
            }, isSignup));
        } catch (failure) {
            setError(failure.message);
            setBusy(false);
        }
    };

    const passwordType = showPassword ? 'text' : 'password';

    return (
        <main className="auth">
            <section className="auth-form">
                <div className="brand"><Logo /> Chatter</div>

                <form onSubmit={handleSubmit}>
                    <h1>{isSignup ? 'Create your account' : 'Sign in to Chatter'}</h1>

                    {isSignup && <Field label="Full name" autoComplete="name" required {...bind('fullName')} />}
                    <Field label="Username" autoComplete="username" autoCapitalize="none" required {...bind('username')} />
                    {isSignup && (
                        <>
                            <Field label="Phone number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" hint="Include the country code. It's used for text alerts." required {...bind('phoneNumber')} />
                            <Field label="Photo link (optional)" type="url" placeholder="https://" hint="Leave it empty to use your initials." {...bind('avatarURL')} />
                        </>
                    )}
                    <Field label="Password" type={passwordType} autoComplete={isSignup ? 'new-password' : 'current-password'} required {...bind('password')}>
                        <button
                            type="button"
                            className="icon-button"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                    </Field>
                    {isSignup && (
                        <Field label="Confirm password" type={passwordType} autoComplete="new-password" required error={mismatch && "The passwords don't match."} {...bind('confirmPassword')} />
                    )}

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <button type="submit" className="button primary wide" disabled={busy}>
                        {busy ? (isSignup ? 'Creating account…' : 'Signing in…') : (isSignup ? 'Create account' : 'Sign in')}
                    </button>
                </form>

                <p className="auth-switch">
                    {isSignup ? 'Already have an account?' : 'New to Chatter?'}{' '}
                    <button type="button" className="link" onClick={switchMode}>{isSignup ? 'Sign in' : 'Create an account'}</button>
                </p>
            </section>

            <AuthPreview />
        </main>
    );
};

export default Auth;
