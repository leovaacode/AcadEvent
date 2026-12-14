import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';
import { loginSchema } from '@/lib/auth.schemas';
import { getApiError } from '@/utils/api.errors';
import { ROLE_ROUTES } from '@/constants/roles';

import FormField from '@/components/ui/FormField';
import SubmitButton from '@/components/ui/SubmitButton';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(credentials) {
    try {
      const user = await login(credentials);

      toast.success(
        `Bem-vindo, ${user.name.split(' ')[0]}!`,
      );

      navigate(ROLE_ROUTES[user.role] || '/', {
        replace: true,
      });
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível entrar.'),
      );
    }
  }

  return (
    <>
      <span className="text-xs font-bold tracking-widest text-primary uppercase">
        Acesse sua conta
      </span>

      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-forest">
        Bem-vindo de volta!
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Entre na sua conta para acompanhar eventos, inscrições e
        oportunidades acadêmicas.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-9 space-y-6"
        noValidate
      >
        <FormField
          name="email"
          label="E-mail"
          type="email"
          icon={Mail}
          placeholder="Seu endereço de e-mail"
          autoComplete="email"
          registration={register('email')}
          error={errors.email?.message}
        />

        <FormField
          name="password"
          label="Senha"
          type="password"
          icon={LockKeyhole}
          placeholder="Digite sua senha"
          autoComplete="current-password"
          registration={register('password')}
          error={errors.password?.message}
        />

        <SubmitButton
          loading={isSubmitting}
          loadingText="Entrando..."
        >
          Entrar na plataforma
        </SubmitButton>
      </form>

      <div className="my-8 border-t border-border" />

      <p className="text-center text-sm text-muted">
        Ainda não possui uma conta?{' '}
        <Link
          to="/cadastro"
          className="font-bold text-primary hover:underline"
        >
          Cadastre-se
        </Link>
      </p>
    </>
  );
}