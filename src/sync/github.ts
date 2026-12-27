import { decodeUtf8Base64, encodeUtf8Base64 } from './base64';
import type { SyncConfig } from './config';

const API = 'https://api.github.com';

export class GitHubSyncError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'GitHubSyncError';
    this.status = status;
  }
}

function headers(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function contentsUrl(config: SyncConfig): string {
  const owner = encodeURIComponent(config.owner);
  const repo = encodeURIComponent(config.repo);
  const path = config.path
    .split('/')
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join('/');
  return `${API}/repos/${owner}/${repo}/contents/${path}`;
}

async function readError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    if (body?.message) return body.message;
  } catch {
    /* ignore non-JSON error bodies */
  }
  return `GitHub request failed (${res.status})`;
}

export interface RemoteFile {
  sha: string;
  text: string;
}

export async function testGitHubConnection(config: SyncConfig): Promise<string> {
  const owner = encodeURIComponent(config.owner);
  const repo = encodeURIComponent(config.repo);
  const res = await fetch(`${API}/repos/${owner}/${repo}`, { headers: headers(config.token) });
  if (!res.ok) {
    throw new GitHubSyncError(await readError(res), res.status);
  }
  const file = await getRemoteFile(config);
  if (!file) return `Connected to ${config.owner}/${config.repo}. ${config.path} is not created yet.`;
  return `Connected to ${config.owner}/${config.repo}. ${config.path} is readable.`;
}

export async function getRemoteFile(config: SyncConfig): Promise<RemoteFile | null> {
  const url = `${contentsUrl(config)}?ref=${encodeURIComponent(config.branch)}`;
  const res = await fetch(url, { headers: headers(config.token) });
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubSyncError(await readError(res), res.status);
  const body = (await res.json()) as { content?: string; encoding?: string; sha?: string };
  if (!body.sha) throw new GitHubSyncError('GitHub response was missing a file SHA.', res.status);
  if (body.encoding && body.encoding !== 'base64') {
    throw new GitHubSyncError(`Unsupported GitHub encoding: ${body.encoding}`, res.status);
  }
  return {
    sha: body.sha,
    text: decodeUtf8Base64(body.content ?? ''),
  };
}

export async function putRemoteFile(
  config: SyncConfig,
  text: string,
  sha: string | null,
  message: string,
): Promise<string> {
  const payload: Record<string, string> = {
    message,
    content: encodeUtf8Base64(text),
    branch: config.branch,
  };
  if (sha) payload.sha = sha;

  const res = await fetch(contentsUrl(config), {
    method: 'PUT',
    headers: {
      ...headers(config.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new GitHubSyncError(await readError(res), res.status);
  const body = (await res.json()) as { content?: { sha?: string } };
  return body.content?.sha ?? sha ?? '';
}
