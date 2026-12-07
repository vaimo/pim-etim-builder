import { Button, Center, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { useState, type FormEvent, type ReactNode } from 'react';

// SHA-256 hex of the password, set at build time. Unset means no password (local use).
const EXPECTED = (import.meta.env.VITE_PASSWORD_HASH ?? '').trim().toLowerCase();
const STORAGE_KEY = 'etim-builder-password-hash';

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Basic client side password gate. Keeps casual visitors out, it is not real security. */
export function PasswordGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(() => !EXPECTED || localStorage.getItem(STORAGE_KEY) === EXPECTED);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  if (unlocked) return <>{children}</>;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if ((await sha256(password)) === EXPECTED) {
      localStorage.setItem(STORAGE_KEY, EXPECTED);
      setUnlocked(true);
    } else {
      setError(true);
    }
  };

  return (
    <Center h="100vh">
      <Paper withBorder p="xl" w={360}>
        <form onSubmit={submit}>
          <Stack>
            <Title order={3}>Vaimo PIM ETIM Builder</Title>
            <Text size="sm" c="dimmed">Enter the password to use the tool.</Text>
            <PasswordInput
              label="Password"
              autoFocus
              value={password}
              error={error ? 'Wrong password' : undefined}
              onChange={(e) => {
                setPassword(e.currentTarget.value);
                setError(false);
              }}
            />
            <Button type="submit">Open</Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  );
}
