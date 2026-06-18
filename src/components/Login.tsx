import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, ArrowRight, ShieldCheck, UserCog, Lock, X } from 'lucide-react';

interface LoginProps {
  onLoginClient: (clientId: string) => boolean;
  onLoginAdmin: () => void;
}

export function Login({ onLoginClient, onLoginAdmin }: LoginProps) {
  const [clientId, setClientId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);

  const mockAdmins = [
    { email: 'admin1@admin.com', password: 'admin' },
    { email: 'admin2@admin.com', password: 'admin' }
  ];

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = clientId.trim().toUpperCase();
    if (cleanId.length < 3) {
      setError('Veuillez entrer un numéro valide.');
      return;
    }
    const success = onLoginClient(cleanId);
    if (!success) {
      setError('Code incorrect. Aucun colis trouvé pour ce numéro.');
    } else {
      setError(null);
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const admin = mockAdmins.find(a => a.email === adminEmail && a.password === adminPassword);
    if (admin || (adminEmail === 'admin@admin.com' && adminPassword === 'admin123')) {
      setAdminError(false);
      onLoginAdmin();
    } else {
      setAdminError(true);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminEmail) {
      setRecoveryMessage(`Un lien de récupération a été envoyé à ${adminEmail}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 overflow-hidden relative">
      
      {!showAdmin ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-8">
            <div className="mx-auto bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-200">
              <Package className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-semibold text-slate-900 tracking-tight mb-2">Suivez vos colis</h1>
            <p className="text-slate-500">Accédez à votre espace avec votre Numéro Unique Client.</p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <form onSubmit={handleClientSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Numéro Unique Client
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    placeholder="Ex: CLI-001 ou Numéro de Tel"
                    className={`w-full px-4 py-4 bg-slate-50 border ${error !== null ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-indigo-500'} rounded-xl text-lg uppercase transition-all outline-none focus:ring-2 focus:border-transparent`}
                  />
                  <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
                  Aucun mot de passe requis. Saisie sécurisée.
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                Accéder à mon espace
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>

          <div className="mt-12 text-center">
            <button 
              type="button"
              onClick={() => setShowAdmin(true)}
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <UserCog className="w-4 h-4" />
              Accès Agent / Guichetier
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative">
            <button 
              onClick={() => setShowAdmin(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center mb-8 pt-4">
              <div className="mx-auto bg-slate-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
                <Lock className="text-slate-600 w-8 h-8" />
              </div>
              <h2 className="text-2xl font-semibold text-slate-900">Authentification Agent</h2>
            </div>

            {!showForgotPassword ? (
              <form onSubmit={handleAdminSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Adresse Email
                    </label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@admin.com, admin1@admin.com..."
                      className={`w-full px-4 py-3 bg-slate-50 border ${adminError ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-indigo-500'} rounded-xl transition-all outline-none focus:ring-2 focus:border-transparent`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full px-4 py-3 bg-slate-50 border ${adminError ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-indigo-500'} rounded-xl transition-all outline-none focus:ring-2 focus:border-transparent`}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button 
                      type="button" 
                      onClick={() => setShowForgotPassword(true)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  {adminError && <p className="text-red-500 text-sm mt-2 text-center">Identifiants incorrects. Veuillez réessayer.</p>}
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-4 rounded-xl flex items-center justify-center transition-colors"
                >
                  Connexion
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-6">
                {recoveryMessage ? (
                  <div className="text-center space-y-4">
                    <p className="text-green-600 bg-green-50 p-4 rounded-xl text-sm font-medium border border-green-100">
                      {recoveryMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setRecoveryMessage(null);
                      }}
                      className="text-indigo-600 text-sm font-medium hover:underline"
                    >
                      Retour à la connexion
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-slate-600 text-center mb-6">
                      Entrez votre adresse email pour recevoir un lien de réinitialisation sécurisé.
                    </p>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Adresse Email
                      </label>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="admin@admin.com"
                        required
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl transition-all outline-none focus:ring-2 focus:border-transparent"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-4 rounded-xl flex items-center justify-center transition-colors"
                    >
                      Envoyer le lien
                    </button>
                    <div className="text-center">
                      <button 
                        type="button" 
                        onClick={() => setShowForgotPassword(false)}
                        className="text-sm text-slate-500 hover:text-slate-700"
                      >
                        Annuler
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
