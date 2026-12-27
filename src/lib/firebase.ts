import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface SignInResult {
  user: User | null;
  needsStandaloneBrowser: boolean;
  errorMessage?: string;
}

export function isEmbeddedPreview(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getStandaloneUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui conta cadastrada. Clique em "Já tenho conta" para entrar.';
    case 'auth/invalid-email':
      return 'Informe um endereço de e-mail válido.';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 6 caracteres.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos. Verifique os dados ou recupere sua senha.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O acesso por e-mail e senha está sendo ativado. Tente novamente em instantes ou entre com Google.';
    default:
      return 'Não foi possível concluir o acesso agora. Tente novamente em alguns segundos.';
  }
}

export async function signInWithGoogle(): Promise<SignInResult> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null, needsStandaloneBrowser: false };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    return { user: result.user, needsStandaloneBrowser: false };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';

    const popupBlockedOrDomain =
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain';

    return {
      user: null,
      needsStandaloneBrowser: popupBlockedOrDomain || isEmbeddedPreview(),
      errorMessage:
        code === 'auth/unauthorized-domain'
          ? 'Este endereço ainda está sincronizando o acesso seguro. Tente novamente em alguns segundos ou abra em uma nova aba.'
          : 'Não foi possível concluir o login na janela pop-up. Você pode abrir o AlfaMundo em uma nova aba do navegador para entrar.',
    };
  }
}

export async function signUpWithEmailPassword(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<SignInResult> {
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim().toLowerCase(),
      input.password
    );
    const cleanName = input.displayName.trim().slice(0, 80);
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
    }
    await sendEmailVerification(cred.user).catch(() => {});
    return { user: cred.user, needsStandaloneBrowser: false };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    return {
      user: null,
      needsStandaloneBrowser: false,
      errorMessage: mapFirebaseAuthError(code),
    };
  }
}

export async function signInWithEmailPassword(input: {
  email: string;
  password: string;
}): Promise<SignInResult> {
  try {
    const cred = await signInWithEmailAndPassword(
      auth,
      input.email.trim().toLowerCase(),
      input.password
    );
    return { user: cred.user, needsStandaloneBrowser: false };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    return {
      user: null,
      needsStandaloneBrowser: false,
      errorMessage: mapFirebaseAuthError(code),
    };
  }
}

export async function sendPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
  const clean = email.trim().toLowerCase();
  if (!clean) {
    return { ok: false, message: 'Digite seu e-mail para receber o link de redefinição.' };
  }
  try {
    await sendPasswordResetEmail(auth, clean);
    return {
      ok: true,
      message: `Enviamos um link de redefinição de senha para ${clean}. Verifique sua caixa de entrada.`,
    };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    return { ok: false, message: mapFirebaseAuthError(code) };
  }
}

export async function resendVerificationEmail(): Promise<{ ok: boolean; message: string }> {
  if (!auth.currentUser) {
    return { ok: false, message: 'Entre na sua conta primeiro.' };
  }
  try {
    await sendEmailVerification(auth.currentUser);
    return {
      ok: true,
      message: `Link de confirmação reenviado para ${auth.currentUser.email}.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Aguarde um instante antes de solicitar um novo e-mail de confirmação.',
    };
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
