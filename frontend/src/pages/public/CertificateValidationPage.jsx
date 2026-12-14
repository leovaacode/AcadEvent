import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  ShieldCheck,
  Search,
  LoaderCircle,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

import { useCertificateValidation } from '@/hooks/useCertificates';
import { getApiError } from '@/utils/api.errors';

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CertificateValidationPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCode = searchParams.get('codigo') ?? '';

  const [input, setInput] = useState(initialCode);
  const [inputError, setInputError] = useState('');

  const code = uuidPattern.test(initialCode)
    ? initialCode
    : '';

  const { isFetching, isSuccess, isError, error } =
    useCertificateValidation(code);

  function handleSubmit(event) {
    event.preventDefault();

    const value = input.trim();

    if (!uuidPattern.test(value)) {
      setInputError('Informe um código de certificado válido.');
      return;
    }

    setInputError('');
    setSearchParams({ codigo: value });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <div className="text-center">
          <div className="mx-auto w-fit rounded-3xl bg-primary-soft p-5 text-primary">
            <ShieldCheck size={48} />
          </div>

          <span className="mt-6 block text-xs font-bold tracking-widest text-primary uppercase">
            Autenticidade acadêmica
          </span>

          <h1 className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl">
            Validação de certificados
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted">
            Verifique se um certificado foi emitido pelo AcadEvent
            utilizando seu código de autenticidade.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8"
        >
          <label
            htmlFor="certificate-code"
            className="text-sm font-bold text-foreground"
          >
            Código do certificado
          </label>

          <input
            id="certificate-code"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setInputError('');
            }}
            placeholder="Digite o código de autenticidade"
            aria-invalid={Boolean(inputError)}
            aria-describedby={inputError ? 'code-error' : undefined}
            className="mt-3 w-full rounded-xl border border-border bg-background px-4 py-4 text-sm"
          />

          {inputError && (
            <p id="code-error" className="mt-2 text-xs text-red-600">
              {inputError}
            </p>
          )}

          <button
            type="submit"
            disabled={isFetching}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 text-sm font-bold text-white hover:bg-forest disabled:opacity-60"
          >
            {isFetching ? (
              <LoaderCircle size={20} className="animate-spin" />
            ) : (
              <Search size={20} />
            )}

            {isFetching
              ? 'Verificando certificado...'
              : 'Verificar autenticidade'}
          </button>
        </form>

        {!isFetching && isSuccess && code && (
          <section className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-6">
            <div className="flex items-center gap-3 text-primary">
              <CheckCircle size={30} />

              <h2 className="text-xl font-extrabold">
                Certificado válido
              </h2>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-green-800">
              O certificado consultado foi localizado e validado
              na base de dados do AcadEvent.
            </p>

            <div className="mt-5 rounded-xl bg-white p-4">
              <p className="text-xs text-muted">
                Código verificado
              </p>

              <p className="mt-2 break-all font-mono text-xs">
                {code}
              </p>
            </div>
          </section>
        )}

        {!isFetching && isError && code && (
          <section className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            <div className="flex items-center gap-3">
              <AlertCircle size={27} />

              <h2 className="text-lg font-bold">
                {error.response?.status === 404
                  ? 'Certificado não encontrado'
                  : 'Não foi possível validar'}
              </h2>
            </div>

            <p className="mt-3 text-sm">
              {getApiError(error)}
            </p>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}