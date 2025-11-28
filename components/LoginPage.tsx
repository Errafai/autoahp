import React, { useState } from 'react';
import { CheckCircle, Scale, Building2, AlertCircle, User, Loader2 } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay for better UX
    setTimeout(() => {
      const normalizedEmail = email.trim().toLowerCase();
      const validEmails = ['o.aherbil7930@uca.ac.ma', 'h.salmi789@uca.ac.ma'];
      const validPassword = '123@';

      if (validEmails.includes(normalizedEmail) && password === validPassword) {
        onLogin();
      } else {
        setError('Email ou mot de passe incorrect.');
        setIsLoading(false);
      }
    }, 800);
  };

  const handleGuestLogin = () => {
    setIsLoading(true);
    // Guest Login - Allows instant access without credentials
    setTimeout(() => {
      onLogin();
    }, 500);
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#2e2a78] text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern effect */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
               <Scale className="text-white" size={24} />
            </div>
            <span className="font-bold text-xl tracking-wide">AutoAHP</span>
          </div>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            La prise de décision <br />
            <span className="text-indigo-300">simplifiée.</span>
          </h1>

          <p className="text-lg text-indigo-100 mb-12 max-w-md leading-relaxed">
            Transformez vos choix complexes en décisions claires grâce à la méthodologie AHP.
          </p>

          <div className="space-y-4 max-w-md">
            <div className="bg-white/10 p-5 rounded-xl backdrop-blur-sm border border-white/10 flex items-start gap-4 hover:bg-white/15 transition-colors duration-300">
              <div className="bg-green-500/20 p-2 rounded-full mt-1 shrink-0">
                <CheckCircle size={20} className="text-green-300" />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Structurez vos idées</h3>
                <p className="text-sm text-indigo-100/70 mt-1">Décomposez les problèmes complexes.</p>
              </div>
            </div>

            <div className="bg-white/10 p-5 rounded-xl backdrop-blur-sm border border-white/10 flex items-start gap-4 hover:bg-white/15 transition-colors duration-300">
              <div className="bg-indigo-400/20 p-2 rounded-full mt-1 shrink-0">
                <Scale size={20} className="text-indigo-300" />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Analysez objectivement</h3>
                <p className="text-sm text-indigo-100/70 mt-1">Comparez avec des mathématiques précises.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-12 pt-8 border-t border-white/10">
          <div className="flex justify-between items-end mb-8">
             <div>
                <h4 className="font-bold text-sm uppercase opacity-70 mb-1 tracking-wider">AHP CALCULATOR</h4>
                <p className="text-xs opacity-50">Système Académique de Décision Multicritère</p>
             </div>
             <div>
                <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-sm tracking-wide">ENSA SAFI</span>
                <p className="text-xs opacity-50 mt-1 text-right">3GATE 2025-2026</p>
             </div>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
             <div>
               <h5 className="text-[10px] uppercase font-bold opacity-60 mb-2 tracking-wider">DÉVELOPPEMENT</h5>
               <p className="font-bold text-sm">Oussama Aherbil</p>
               <p className="text-xs opacity-60">Élève Ingénieur, 3GATE</p>
             </div>
             <div>
               <h5 className="text-[10px] uppercase font-bold opacity-60 mb-2 tracking-wider">ENCADREMENT</h5>
               <p className="font-bold text-sm">Madame Houda Salmi</p>
               <p className="text-xs opacity-60">Professeur Chercheur</p>
             </div>
          </div>
          
          <div className="mt-8 text-center border-t border-white/5 pt-4">
            <p className="text-[10px] opacity-40 flex items-center justify-center gap-2">
               <Building2 size={10} /> USAGE ACADÉMIQUE INTERNE UNIQUEMENT
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8 animate-fadeIn">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Bienvenue</h2>
            <p className="mt-2 text-sm text-slate-500">Connectez-vous pour accéder à votre espace de décision.</p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3 animate-fadeIn rounded-r">
                <AlertCircle className="text-red-500 shrink-0" size={20} />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">Adresse Email</label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input 
                    id="email" 
                    name="email" 
                    type="email" 
                    autoComplete="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full pl-10 px-3 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" 
                    placeholder="vous@uca.ac.ma" 
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">Mot de passe</label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                     <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                     </svg>
                  </div>
                  <input 
                    id="password" 
                    name="password" 
                    type="password" 
                    autoComplete="current-password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full pl-10 px-3 py-3 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" 
                    placeholder="••••••••" 
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-500 cursor-pointer">Se souvenir de moi</label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">Mot de passe oublié ?</a>
              </div>
            </div>

            <div className="space-y-4">
              <button 
                type="submit" 
                disabled={isLoading}
                className="group relative w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-[#4f46e5] hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : 'Se connecter'}
              </button>
              
              {/* Option "Invité" preserved as requested */}
              <button 
                type="button" 
                onClick={handleGuestLogin}
                disabled={isLoading}
                className="w-full flex justify-center items-center py-3 px-4 border border-slate-200 text-sm font-medium rounded-lg text-slate-600 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
              >
                <User size={16} className="mr-2" /> Continuer en tant qu'invité
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-400">Ou continuer avec</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <button type="button" onClick={() => alert("Fonctionnalité non disponible dans cette démo.")} className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-slate-200 rounded-lg shadow-sm bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                <span className="sr-only">Sign in with Google</span>
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.013-1.147 8.027-3.24 2.053-2.067 2.64-5.333 2.64-7.96 0-.613-.067-1.12-.173-1.6h-10.5z" fill="#EA4335" /></svg>
                <span className="ml-2">Google</span>
              </button>

              <button type="button" onClick={() => alert("Fonctionnalité non disponible dans cette démo.")} className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-slate-200 rounded-lg shadow-sm bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                <span className="sr-only">Sign in with Microsoft</span>
                 <svg className="w-5 h-5" viewBox="0 0 23 23"><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M12 1h10v10H12z"/><path fill="#05a6f0" d="M1 12h10v10H1z"/><path fill="#ffba08" d="M12 12h10v10H12z"/></svg>
                 <span className="ml-2">Microsoft</span>
              </button>
            </div>
          </div>
          
          <p className="text-center text-sm text-slate-500 mt-8">
             Pas encore de compte ? <a href="#" className="font-bold text-indigo-600 hover:text-indigo-500">Créer un compte</a>
          </p>
        </div>
      </div>
    </div>
  );
};