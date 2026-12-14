import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-forest">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle, #ffffff 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      <div className="grid min-h-[460px] lg:grid-cols-[1.1fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative flex flex-col justify-center px-8 py-14 sm:px-12 lg:px-16"
        >
          <div className="mb-7 flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-green-100">
            <Sparkles size={15} />
            EXPLORE. APRENDA. CONECTE-SE.
          </div>

          <h1 className="max-w-xl text-4xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-5xl xl:text-6xl">
            O conhecimento
            <br />
            acontece <span className="text-green-300">aqui.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-green-100/80 sm:text-lg">
            Descubra eventos, desenvolva novas habilidades e viva experiências
            que transformam sua jornada acadêmica.
          </p>

          <div className="mt-9">
            <a
              href="#eventos"
              className="inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-forest transition-transform hover:-translate-y-1"
            >
              Explorar eventos
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="mt-10 flex items-center gap-3 text-sm text-green-100/70">
            <GraduationCap size={22} />
            IFNMG — Campus Salinas
          </div>
        </motion.div>

        <div
          className="relative min-h-[260px] bg-primary bg-cover bg-center lg:min-h-full"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(18,61,41,0.20), rgba(18,61,41,0.45)), url(/images/hero-campus.avif)',
          }}
          role="img"
          aria-label="Ambiente acadêmico"
        >
          <div className="absolute right-6 bottom-6 left-6 rounded-2xl border border-white/20 bg-forest/70 p-5 text-white backdrop-blur-md">
            <span className="text-xs font-semibold tracking-widest text-green-200">
              SUA JORNADA COMEÇA AQUI
            </span>

            <p className="mt-2 font-heading text-xl font-bold">
              Conhecimento que conecta.
              <br />
              Experiências que transformam.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}