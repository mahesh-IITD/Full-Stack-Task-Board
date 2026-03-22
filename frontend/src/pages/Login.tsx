import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Login() {
  const { authState, authDispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  // State to toggle between Login and Signup modes
  const [isSignUp, setIsSignUp] = useState(false);

  // Signup Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isSignUp) {
      const newUser = {
        id: `u-${Date.now()}`,
        name: name,
        email: email,
      };
      
      authDispatch({ type: 'SIGNUP', payload: newUser });
      
      navigate('/projects');

    } else {
      // LOG IN LOGIC 
      const existingUser = authState.users.find(u => u.email === email);
      
      if (existingUser) {
        authDispatch({ type: 'LOGIN', payload: existingUser });
        navigate('/projects'); 
      } else {
        alert("Account not found! Please check your email or Sign Up.");
      }
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <h2>{isSignUp ? 'Create your account' : 'Log in to your account'}</h2>
        
        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <div className={styles.formGroup}>
              <label>Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Enter your full name"
                required={isSignUp} 
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="e.g. mahesh@example.com"
              required 
            />
          </div>

          <div className={styles.formGroup}>
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="Enter password"
              required 
            />
          </div>

          <button type="submit" className={styles.submitBtn}>
            {isSignUp ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <div className={styles.toggleText}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <button 
            type="button" 
            className={styles.toggleLink} 
            onClick={() => setIsSignUp(!isSignUp)} 
          >
            {isSignUp ? 'Log in' : 'Sign up'}
          </button>
        </div>
      </div>
    </div>
  );
}