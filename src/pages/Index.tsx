import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Heart, Stethoscope, Activity, ShieldCheck, Clock, MapPin, Phone, Mail, ChevronRight } from "lucide-react";
import SystemFeatures from "@/components/SystemFeatures";
import SystemStats from "@/components/SystemStats";
import WhatsAppFloat from "@/components/WhatsAppFloat";

const Index = () => {
  return (
    <>
      {/* Topbar da clínica com acesso ao Portal do Paciente */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/70 backdrop-blur dark:bg-gray-900/70">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <img src="/favicon.ico" alt="Clínica" className="h-6 w-6" />
            <span className="font-semibold text-gray-900 dark:text-white">
              Clínica Vida Plena
            </span>
          </div>
          <Button asChild>
            <Link to="/portal-paciente">Portal do Paciente</Link>
          </Button>
        </div>
      </header>

      {/* Hero – Clínica Médica */}
      <section className="relative overflow-hidden">
        <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <span className="inline-flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 font-medium">
                  <ShieldCheck className="h-4 w-4" />
                  Excelência em Saúde
                </span>
                <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                  Cuidado completo e humanizado para a sua saúde
                </h1>
                <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
                  Realizamos exames com tecnologia de ponta: cardiologia, raio‑X, tomografia, ultrassonografia,
                  ressonância e muito mais. Resultados com agilidade e segurança.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild size="lg">
                    <Link to="/portal-paciente" className="flex items-center gap-2">
                      Acessar Portal do Paciente
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/clinica-login">Área da Clínica</Link>
                  </Button>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full border text-xs text-gray-700 dark:text-gray-200 dark:border-gray-700">
                    Resultados Online
                  </span>
                  <span className="px-3 py-1 rounded-full border text-xs text-gray-700 dark:text-gray-200 dark:border-gray-700">
                    Equipe Especializada
                  </span>
                  <span className="px-3 py-1 rounded-full border text-xs text-gray-700 dark:text-gray-200 dark:border-gray-700">
                    Tecnologia de Ponta
                  </span>
                </div>
              </div>
              <div className="relative">
                <Card className="border-0 shadow-xl bg-white/90 dark:bg-gray-800/90">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Stethoscope className="h-5 w-5 text-blue-600" />
                      Exames com Qualidade
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-gray-600 dark:text-gray-300">
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-blue-600" />
                        Eletrocardiograma (ECG), MAPA e Holter
                      </li>
                      <li className="flex items-center gap-2">
                        <Heart className="h-4 w-4 text-blue-600" />
                        Ecocardiograma Doppler
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-blue-600" />
                        Raio‑X e Tomografia Computadorizada
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        Resultados rápidos e portal seguro
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catálogo de Exames */}
      <section className="py-16 lg:py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Exames Disponíveis
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">
              Cobertura completa para diagnóstico preciso.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Cardiologia */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Cardiologia</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>ECG em repouso e esforço</li>
                  <li>Holter 24/48h</li>
                  <li>MAPA (Pressão 24h)</li>
                  <li>Ecocardiograma Doppler</li>
                </ul>
              </CardContent>
            </Card>
            {/* Raio-X */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Raio‑X</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Raio‑X de Tórax</li>
                  <li>Raio‑X Ortopédico</li>
                  <li>Raio‑X Odontológico</li>
                </ul>
              </CardContent>
            </Card>
            {/* Tomografia */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Tomografia</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Tomografia de Crânio</li>
                  <li>Tomografia de Tórax</li>
                  <li>Tomografia Abdominal</li>
                </ul>
              </CardContent>
            </Card>
            {/* Ultrassonografia */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Ultrassonografia</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>USG Obstétrica</li>
                  <li>USG Abdominal</li>
                  <li>USG Doppler</li>
                </ul>
              </CardContent>
            </Card>
            {/* Ressonância */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Ressonância Magnética</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Neuro (cérebro/coluna)</li>
                  <li>Músculo-esquelético</li>
                  <li>Abdome/Pelve</li>
                </ul>
              </CardContent>
            </Card>
            {/* Laboratório */}
            <Card className="hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Laboratório</CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Exames de sangue e urina</li>
                  <li>Dosagens hormonais</li>
                  <li>Testes específicos</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                  Segurança
                </CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                Protocolos atualizados e ambiente controlado.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-blue-600" />
                  Especialistas
                </CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                Equipe experiente e atenciosa para te orientar.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  Agilidade
                </CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                Agendamentos rápidos e resultados online.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-blue-600" />
                  Tecnologia
                </CardTitle>
              </CardHeader>
              <CardContent className="text-gray-600 dark:text-gray-300">
                Equipamentos modernos para imagens precisas.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Seções originais do sistema */}
      <SystemFeatures />
      <SystemStats />

      {/* Depoimentos */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center">
            Depoimentos
          </h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6 text-gray-600 dark:text-gray-300">
                “Atendimento excelente e resultado disponível no mesmo dia. Recomendo!”
                <div className="mt-3 font-semibold text-gray-900 dark:text-white">Maria S.</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6 text-gray-600 dark:text-gray-300">
                “Equipe muito atenciosa e exames de alta qualidade.”
                <div className="mt-3 font-semibold text-gray-900 dark:text-white">João P.</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md">
              <CardContent className="pt-6 text-gray-600 dark:text-gray-300">
                “Processo simples e portal do paciente muito prático para acessar laudos.”
                <div className="mt-3 font-semibold text-gray-900 dark:text-white">Carla R.</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Convênios e Contato */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Convênios</h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Atendemos diversos planos de saúde. Consulte disponibilidade.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full border text-sm dark:border-gray-700">Unimed</span>
                <span className="px-3 py-1 rounded-full border text-sm dark:border-gray-700">Amil</span>
                <span className="px-3 py-1 rounded-full border text-sm dark:border-gray-700">Bradesco</span>
                <span className="px-3 py-1 rounded-full border text-sm dark:border-gray-700">Particular</span>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Onde estamos</h3>
              <div className="mt-4 space-y-2 text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Rua Exemplo, 123 – Centro, Sua Cidade
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-600" />
                  (11) 99999-0000
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-600" />
                  contato@clinicavidaplena.com
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-12 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            Acesse seus resultados com praticidade
          </h3>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Use o Portal do Paciente para visualizar laudos e acompanhar seus exames.
          </p>
          <div className="mt-6">
            <Button asChild size="lg">
              <Link to="/portal-paciente">Ir para o Portal do Paciente</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Rodapé simples */}
      <footer className="border-t py-6">
        <div className="max-w-7xl mx-auto px-6 text-sm text-gray-600 dark:text-gray-400">
          © {new Date().getFullYear()} Clínica Vida Plena. Todos os direitos reservados.
        </div>
      </footer>

      {/* WhatsApp Float */}
      <WhatsAppFloat />
    </>
  );
};

export default Index;