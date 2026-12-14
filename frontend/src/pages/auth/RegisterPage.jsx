import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '@/hooks/useAuth';
import { registerSchema } from '@/lib/auth.schemas';
import { getApiError } from '@/utils/api.errors';

import FormField from '@/components/ui/FormField';
import SubmitButton from '@/components/ui/SubmitButton';

export default function RegisterPage() {
  const navigate = useNavigate();

  const { register: createAccount } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data) {
    try {
      await createAccount({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      toast.success('Conta criada com sucesso!');

      navigate('/participante', {
        replace: true,
      });
    } catch (error) {
      toast.error(
        getApiError(error, 'Não foi possível criar sua conta.'),
      );
    }
  }

  return (
    <>
      <span className="text-xs font-bold tracking-widest text-primary uppercase">
        Comece sua jornada
      </span>

      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-forest">
        Crie sua conta.
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-muted">
        Descubra novas oportunidades e faça parte da nossa comunidade
        acadêmica.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 space-y-5"
        noValidate
      >
        <FormField
          name="name"
          label="Nome completo"
          icon={User}
          placeholder="Seu nome completo"
          autoComplete="name"
          registration={register('name')}
          error={errors.name?.message}
        />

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
          placeholder="No mínimo 8 caracteres"
          autoComplete="new-password"
          registration={register('password')}
          error={errors.password?.message}
        />

        <FormField
          name="confirmPassword"
          label="Confirmar senha"
          type="password"
          icon={LockKeyhole}
          placeholder="Repita sua senha"
          autoComplete="new-password"
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        <SubmitButton
          loading={isSubmitting}
          loadingText="Criando sua conta..."
        >
          Criar minha conta
        </SubmitButton>
      </form>

      <div className="my-6 border-t border-border" />

      <p className="text-center text-sm text-muted">
        Já possui uma conta?{' '}
        <Link
          to="/login"
          className="font-bold text-primary hover:underline"
        >
          Faça login
        </Link>
      </p>
    </>
  );
}