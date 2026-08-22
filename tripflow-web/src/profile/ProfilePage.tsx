import { useState } from "react";
import * as authApi from "../api/auth";
import { getErrorMessage } from "../api/errors";
import { getAccessToken, useAuthStore } from "../auth/authStore";
import { Alert } from "../components/Alert";
import { BackLink } from "../components/BackLink";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { pushToast } from "../toast/toastStore";
import { TwoFactorDisableModal } from "./TwoFactorDisableModal";
import { TwoFactorSetupModal } from "./TwoFactorSetupModal";

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M11.5 2.5a1.5 1.5 0 0 1 2 2L5 13l-3 1 1-3 8.5-8.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const [modal, setModal] = useState<"enable" | "disable" | null>(null);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  if (!user) return null;

  const startEditName = () => {
    setNameDraft(user.name);
    setNameError(null);
    setIsEditingName(true);
  };

  const cancelEditName = () => setIsEditingName(false);

  const handleSaveName = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed || trimmed === user.name) {
      setIsEditingName(false);
      return;
    }

    setIsSavingName(true);
    setNameError(null);
    try {
      const updated = await authApi.updateProfile(trimmed);
      setSession(getAccessToken()!, updated);
      setIsEditingName(false);
      pushToast("Nome atualizado.");
    } catch (error) {
      setNameError(getErrorMessage(error));
    } finally {
      setIsSavingName(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <BackLink to="/" label="Voltar pras viagens" />

      <Card>
        <h1 className="font-display mb-4 text-xl font-semibold text-navy-900">Sua conta</h1>
        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-navy-700/70">Nome</dt>
            <dd>
              {isEditingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSaveName();
                  }}
                  className="flex flex-wrap items-center justify-end gap-2"
                >
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") cancelEditName();
                    }}
                    autoFocus
                    maxLength={120}
                    className="rounded-lg border border-cream-300 bg-white px-2 py-1 text-sm font-medium text-navy-900
                      shadow-sm outline-none transition-colors focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                  <Button type="submit" isLoading={isSavingName} disabled={!nameDraft.trim()}>
                    Salvar
                  </Button>
                  <Button type="button" variant="secondary" onClick={cancelEditName}>
                    Cancelar
                  </Button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-navy-900">{user.name}</span>
                  <button
                    type="button"
                    onClick={startEditName}
                    aria-label="Editar nome"
                    className="rounded-full p-1 text-navy-700/50 transition-colors hover:bg-cream-200 hover:text-navy-900"
                  >
                    <PencilIcon />
                  </button>
                </div>
              )}
            </dd>
          </div>
          {nameError && <Alert message={nameError} />}
          <div className="flex items-center justify-between">
            <dt className="text-navy-700/70">E-mail</dt>
            <dd className="font-medium text-navy-900">{user.email}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-navy-700/70">E-mail confirmado</dt>
            <dd>
              <Badge tone={user.emailConfirmed ? "success" : "warning"}>{user.emailConfirmed ? "Sim" : "Nao"}</Badge>
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="font-display mb-4 text-lg font-medium text-navy-900">Seguranca</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-navy-900">Verificacao em duas etapas (2FA)</p>
            <p className="mt-1 text-sm text-navy-700/70">
              {user.twoFactorEnabled
                ? "Ativada - o login pede um codigo do app autenticador, alem da senha."
                : "Desativada - adicione uma camada extra de seguranca no login."}
            </p>
          </div>
          <Badge tone={user.twoFactorEnabled ? "success" : "neutral"}>{user.twoFactorEnabled ? "Ativado" : "Desativado"}</Badge>
        </div>
        <div className="mt-4">
          {user.twoFactorEnabled ? (
            <Button variant="danger" onClick={() => setModal("disable")}>
              Desativar 2FA
            </Button>
          ) : (
            <Button onClick={() => setModal("enable")}>Ativar 2FA</Button>
          )}
        </div>
      </Card>

      {modal === "enable" && <TwoFactorSetupModal onClose={() => setModal(null)} />}
      {modal === "disable" && <TwoFactorDisableModal onClose={() => setModal(null)} />}
    </div>
  );
}
