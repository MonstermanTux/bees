import { useState } from 'react';
import { clearSyncToken, type SyncConfig, type SyncMeta } from './sync/config';
import { testGitHubConnection } from './sync/github';

export function CloudSyncSettings({
  config,
  meta,
  message,
  syncing,
  onConfig,
  onSyncNow,
  onMessage,
}: {
  config: SyncConfig;
  meta: SyncMeta;
  message: string;
  syncing: boolean;
  onConfig: (next: SyncConfig) => void;
  onSyncNow: () => Promise<void>;
  onMessage: (value: string) => void;
}) {
  const [tokenDraft, setTokenDraft] = useState('');
  const [testing, setTesting] = useState(false);
  const tokenSaved = Boolean(config.token);

  function updateField<K extends keyof SyncConfig>(key: K, value: SyncConfig[K]) {
    onConfig({ ...config, [key]: value });
  }

  function saveToken() {
    const token = tokenDraft.trim();
    if (!token) {
      onMessage('Paste a fine-grained GitHub token first.');
      return;
    }
    onConfig({ ...config, token, autoSync: true });
    setTokenDraft('');
    onMessage('Token saved on this device only. Auto-sync is on.');
  }

  async function testConnection() {
    const token = tokenDraft.trim() || config.token;
    if (!token) {
      onMessage('Save a GitHub token before testing.');
      return;
    }
    setTesting(true);
    onMessage('');
    try {
      const result = await testGitHubConnection({ ...config, token });
      onMessage(result);
    } catch (err) {
      onMessage(err instanceof Error ? err.message : 'Connection test failed');
    } finally {
      setTesting(false);
    }
  }

  return (
    <section className="sync-panel" id="cloud-sync">
      <h3>Cloud Sync (GitHub)</h3>
      <p className="muted">
        Hive edits still save immediately on this phone. When a token is saved, the app can copy
        bees-data.json to the private MonstermanTux/bees-data repo. The token stays in this
        browser’s localStorage and is sent only to https://api.github.com.
      </p>

      <div className="stack">
        <label className="field">
          Owner
          <input value={config.owner} onChange={(e) => updateField('owner', e.target.value)} />
        </label>
        <label className="field">
          Repo
          <input value={config.repo} onChange={(e) => updateField('repo', e.target.value)} />
        </label>
        <label className="field">
          Branch
          <input value={config.branch} onChange={(e) => updateField('branch', e.target.value)} />
        </label>
        <label className="field">
          File path
          <input value={config.path} onChange={(e) => updateField('path', e.target.value)} />
        </label>
        <label className="field">
          Fine-grained personal access token
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder={tokenSaved ? 'Token saved on this device' : 'github_pat_…'}
            value={tokenDraft}
            onChange={(e) => setTokenDraft(e.target.value)}
          />
        </label>
        <button type="button" onClick={saveToken}>
          Save token
        </button>
        <label className="toggle">
          <input
            type="checkbox"
            checked={config.autoSync}
            disabled={!tokenSaved}
            onChange={(e) => updateField('autoSync', e.target.checked)}
          />
          Auto-sync
        </label>
        <div className="row">
          <button type="button" className="ghost" onClick={() => void testConnection()} disabled={testing}>
            {testing ? 'Testing…' : 'Test Connection'}
          </button>
          <button type="button" onClick={() => void onSyncNow()} disabled={syncing || !tokenSaved}>
            {syncing ? 'Syncing…' : 'Sync Now'}
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              onConfig(clearSyncToken());
              setTokenDraft('');
              onMessage('Token cleared from this device.');
            }}
            disabled={!tokenSaved}
          >
            Clear Token
          </button>
        </div>
      </div>

      <p className="muted">
        Last synced: {meta.lastSyncedAt ? new Date(meta.lastSyncedAt).toLocaleString('en-AU') : 'never'}
        {meta.pendingChanges ? ' · pending local changes' : ''}
      </p>
      {meta.lastError && <p className="callout danger">{meta.lastError}</p>}
      {message && <p className="callout">{message}</p>}

      <details>
        <summary>How to create a GitHub token (4 steps)</summary>
        <ol className="steps">
          <li>
            Open GitHub → Settings → Developer settings → Personal access tokens → Fine-grained
            tokens → Generate new token.
          </li>
          <li>
            Name it (for example “Pimpama hive sync”), set an expiry, and under Repository access
            choose <strong>Only select repositories</strong> → <code>MonstermanTux/bees-data</code>.
          </li>
          <li>
            Under Repository permissions set <strong>Contents: Read and write</strong>. Leave every
            other permission at No access.
          </li>
          <li>
            Generate the token, copy it once, paste it into the password field above, then tap Save
            token. Do not put the token in Dropbox, email, or the public bees repo.
          </li>
        </ol>
      </details>
    </section>
  );
}
