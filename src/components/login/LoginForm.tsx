import { type FormEvent, useState } from 'react';
import { InputField } from './InputField';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <InputField
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="pilot@aether.space"
        autoComplete="email"
      />

      <InputField
        label="Password"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        placeholder="Enter access key"
        autoComplete="current-password"
      />

      <div className="pt-2">
        <button
          type="submit"
          className="min-h-12 w-full rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aether-cyan/70"
        >
          Initialize Demo Access
        </button>
      </div>
    </form>
  );
}
