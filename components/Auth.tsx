import React, { useState } from 'react';
import { UserRole } from '../types';
import { ChefHat, Building2, User, MapPin, Star, CheckCircle, ArrowRight, X, Menu } from 'lucide-react';

interface AuthProps {
  onLogin: (role: UserRole, name: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.FREELANCER);
  const [name, setName] = useState('');

  const openAuth = (role: UserRole) => {
    setSelectedRole(role);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(selectedRole, name);
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 font-sans text-gray-800">
      
      {/* Navigation */}
      <nav className="w-full py-6 px-6 md:px-12 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
            <ChefHat size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">Chef de Plantão</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <button onClick={() => openAuth(UserRole.FREELANCER)} className="text-sm font-medium text-gray-600 hover:text-brand-600">Entrar</button>
          <button 
            onClick={() => openAuth(UserRole.FREELANCER)}
            className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-md hover:shadow-lg"
          >
            Cadastrar
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 md:px-12 py-12 md:py-20 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight">
              Conecte-se com <span className="text-brand-600">oportunidades</span> de trabalho por turno
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed max-w-lg">
              A plataforma que conecta profissionais operacionais com restaurantes, bares e padarias. Trabalhe quando quiser, contrate quando precisar.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => openAuth(UserRole.FREELANCER)}
                className="bg-brand-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-200/50 flex items-center justify-center gap-2"
              >
                <User size={20} />
                Sou Freelancer
              </button>
              <button 
                onClick={() => openAuth(UserRole.RESTAURANT)}
                className="bg-white text-gray-900 border border-gray-200 px-8 py-4 rounded-xl font-bold hover:border-brand-600 hover:text-brand-600 transition-all flex items-center justify-center gap-2"
              >
                <Building2 size={20} />
                Sou Estabelecimento
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-brand-200/50 rounded-3xl blur-2xl -z-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=1000" 
              alt="Kitchen staff working" 
              className="rounded-3xl shadow-2xl object-cover h-[500px] w-full"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">Como funciona</h2>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">Uma plataforma completa para conectar profissionais e estabelecimentos de forma segura e eficiente.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {[
            { 
              icon: <MapPin size={32} />, 
              title: "Encontre Vagas", 
              desc: "Descubra oportunidades próximas a você por mapa ou lista. Filtre por função, horário e urgência." 
            },
            { 
              icon: <CheckCircle size={32} />, 
              title: "Check-in com GPS", 
              desc: "Sistema de check-in e check-out com localização para garantir presença e segurança." 
            },
            { 
              icon: <Star size={32} />, 
              title: "Sistema de Reputação", 
              desc: "Avaliações obrigatórias após cada plantão mantêm a qualidade e confiança da plataforma." 
            }
          ].map((item, i) => (
            <div key={i} className="bg-brand-50/50 p-8 rounded-2xl border border-brand-100 hover:border-brand-300 transition-colors text-left group">
              <div className="w-16 h-16 bg-brand-600 text-white rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Freelancer Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <img 
            src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800" 
            alt="Chef checking phone" 
            className="rounded-3xl shadow-2xl order-2 md:order-1"
          />
          <div className="order-1 md:order-2 space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Para Freelancers</h2>
            <p className="text-lg text-gray-600">Trabalhe quando e onde quiser. Construa sua reputação e acesse as melhores oportunidades.</p>
            
            <ul className="space-y-4">
              {[
                "Cadastro Gratuito e simples",
                "Vagas próximas em tempo real",
                "Pagamento garantido e transparente",
                "Construa sua carreira e reputação"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="bg-brand-100 p-1 rounded-full text-brand-600 mt-1">
                    <CheckCircle size={16} />
                  </div>
                  <span className="font-medium text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
            
            <button 
              onClick={() => openAuth(UserRole.FREELANCER)}
              className="text-brand-600 font-bold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Começar agora <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* Restaurant Section */}
      <section className="bg-gray-900 text-white py-20 px-6 md:px-12 rounded-t-[3rem] mb-[-3rem] relative z-0">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center pb-12">
          <div className="space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold">Para Estabelecimentos</h2>
            <p className="text-gray-300 text-lg">Contrate profissionais qualificados por turno. Sem burocracia, com segurança e qualidade garantida.</p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                <h4 className="font-bold text-lg mb-2 text-brand-400">Assinatura Mensal</h4>
                <p className="text-sm text-gray-400">R$ 149/mês para publicar vagas ilimitadas e acessar banco de talentos.</p>
              </div>
              <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                <h4 className="font-bold text-lg mb-2 text-brand-400">Gestão Completa</h4>
                <p className="text-sm text-gray-400">Controle de check-in, avaliações e pagamentos em um só lugar.</p>
              </div>
            </div>

            <button 
              onClick={() => openAuth(UserRole.RESTAURANT)}
              className="bg-brand-500 hover:bg-brand-400 text-gray-900 px-8 py-3 rounded-xl font-bold transition-all w-full md:w-auto"
            >
              Cadastrar Estabelecimento
            </button>
          </div>
          <div className="relative">
             <img 
              src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800" 
              alt="Restaurant Manager" 
              className="rounded-3xl shadow-2xl border-4 border-gray-800"
            />
          </div>
        </div>
      </section>

      {/* New CTA Section */}
      <section className="bg-brand-600 py-24 px-6 text-center relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">Pronto para começar?</h2>
          <p className="text-lg md:text-xl text-brand-50 max-w-2xl mx-auto font-medium">
            Junte-se a centenas de profissionais e estabelecimentos que já confiam na nossa plataforma
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6 pt-4">
             <button 
                onClick={() => openAuth(UserRole.FREELANCER)}
                className="bg-white text-brand-700 px-8 py-4 rounded-xl font-bold hover:bg-brand-50 transition-colors shadow-lg text-lg"
              >
                Cadastrar como Freelancer
              </button>
              <button 
                onClick={() => openAuth(UserRole.RESTAURANT)}
                className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-colors text-lg"
              >
                Cadastrar Estabelecimento
              </button>
          </div>
        </div>
      </section>

      {/* New Comprehensive Footer */}
      <footer className="bg-gray-900 text-gray-400 py-16 px-6">
         <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-white mb-4">
                  <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
                    <ChefHat size={20} />
                  </div>
                  <span className="font-bold text-xl">Chef de Plantão</span>
               </div>
               <p className="text-sm leading-relaxed">Conectando profissionais com oportunidades. A revolução do trabalho na gastronomia.</p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Para Freelancers</h4>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-brand-500 transition-colors">Como funciona</a></li>
                <li><button onClick={() => openAuth(UserRole.FREELANCER)} className="hover:text-brand-500 transition-colors">Cadastrar</button></li>
                <li><a href="#" className="hover:text-brand-500 transition-colors">Vagas</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Para Estabelecimentos</h4>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-brand-500 transition-colors">Planos</a></li>
                <li><button onClick={() => openAuth(UserRole.RESTAURANT)} className="hover:text-brand-500 transition-colors">Publicar vaga</button></li>
                <li><a href="#" className="hover:text-brand-500 transition-colors">Suporte</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Contato</h4>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-brand-500 transition-colors">Ajuda</a></li>
                <li><a href="#" className="hover:text-brand-500 transition-colors">Termos de uso</a></li>
                <li><a href="#" className="hover:text-brand-500 transition-colors">Privacidade</a></li>
              </ul>
            </div>
         </div>
         
         <div className="max-w-7xl mx-auto border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>© 2024 Chef de Plantão. Todos os direitos reservados.</p>
         </div>
      </footer>

      {/* Auth Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 relative shadow-2xl animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
                {selectedRole === UserRole.FREELANCER ? <User size={32} /> : <Building2 size={32} />}
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                {selectedRole === UserRole.FREELANCER ? 'Login Freelancer' : 'Acesso Estabelecimento'}
              </h3>
              <p className="text-gray-500 mt-2">Entre para continuar</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {selectedRole === UserRole.FREELANCER ? 'Nome Completo' : 'Nome do Estabelecimento'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                  placeholder={selectedRole === UserRole.FREELANCER ? "Ex: João Silva" : "Ex: Restaurante do Chef"}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-brand-200/50 flex items-center justify-center gap-2"
              >
                Acessar Plataforma
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="text-xs text-center text-gray-400 mt-6">
              Este é um MVP de demonstração. Não é necessário senha.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};