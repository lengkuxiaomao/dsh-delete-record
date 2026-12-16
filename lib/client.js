/**
 * dsh-plugin-session-delete — browser half (fusion edition).
 *
 * Adds a Delete conversation… entry to the DSH 0.3 session context menu with a
 * full modal confirmation. The modal previews agent-spawned child sessions
 * that will be deleted too and ordinary forks that will be kept. The host
 * route is the loopback `/api/session-delete` endpoint.
 */
window.__ModuleLoader__.load({
  id: "dsh-plugin-delete-conversation",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const NS = "dshSessionDelete";
    const DICTS = {
      "zh": {
        "menu.deleteSession": "删除对话…",
        "dialog.title": "永久删除这条对话？",
        "dialog.desc": "将永久删除“{title}”的会话日志和派生缓存，无法恢复。如果该对话正在运行或已载入内存，会先停止它。共享附件与工作区文件不会被删除。",
        "dialog.running": "这条对话正在运行；继续会先停止它当前的工作。",
        "dialog.cancel": "取消",
        "dialog.confirm": "永久删除",
        "dialog.deleting": "正在删除…",
        "dialog.close": "关闭",
        "toast.deleted": "对话已永久删除",
        "toast.deletedWithWarnings": "已删除，但有 {count} 项关联清理未完成",
        "error.notFound": "找不到这条对话，它可能已经被删除。",
        "error.unsupported": "这个删除入口只支持普通对话。",
        "error.live": "无法安全停止仍在内存中的对话。请完全退出并重新打开 DeepSeek Harness 后再试。",
        "error.noConnection": "无法连接本地 Host，请确认 DeepSeek Harness 仍在运行。",
        "error.generic": "删除失败，请稍后再试。",
        "dialog.checking": "正在检查关联子会话…",
        "dialog.cascade": "将同时删除 {count} 个 Agent 子会话（其中 {running} 个正在运行）。",
        "dialog.cascadeNoRunning": "将同时删除 {count} 个 Agent 子会话。",
        "dialog.forksKept": "另有 {count} 个普通 fork 子会话会保留。",
        "toast.deferred": "已删除；{count} 个会话的磁盘残留将在下次启动时彻底清除。",
        "toast.deferredZero": "已删除；剩余磁盘残留将在下次启动时彻底清除。",
        "toast.alreadyGone": "这条对话已不存在，已刷新列表。",
        "error.listFailed": "无法读取会话列表，已取消删除（请重试）。",
        "error.partial": "部分文件未能删除，请重启应用后重试。",
        "error.forbidden": "请求被拒绝（跨站防护）。",
        "error.hasChildren": "此会话仍有 {count} 个子会话无法一并处理，已取消删除。",
        "error.network": "请求失败：{message}"
      },
      "en": {
        "menu.deleteSession": "Delete conversation…",
        "dialog.title": "Delete this conversation permanently?",
        "dialog.desc": "This permanently deletes the conversation log and derived cache for \"{title}\". This cannot be undone. If the conversation is running or loaded in memory, it will be stopped first. Shared attachments and workspace files are not deleted.",
        "dialog.running": "This conversation is running. Continuing will stop its current work first.",
        "dialog.cancel": "Cancel",
        "dialog.confirm": "Delete permanently",
        "dialog.deleting": "Deleting…",
        "dialog.close": "Close",
        "toast.deleted": "Conversation permanently deleted",
        "toast.deletedWithWarnings": "Deleted, but {count} related cleanup item(s) did not finish",
        "error.notFound": "This conversation no longer exists.",
        "error.unsupported": "Only ordinary conversations can be deleted here.",
        "error.live": "The conversation could not be stopped safely. Quit and reopen DeepSeek Harness, then try again.",
        "error.noConnection": "Cannot reach the local Host. Is DeepSeek Harness still running?",
        "error.generic": "Could not delete the conversation. Try again later.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "ja": {
        "menu.deleteSession": "会話を削除…",
        "dialog.title": "この会話を完全に削除しますか？",
        "dialog.desc": "「{title}」の会話ログと派生キャッシュを完全に削除します。元に戻すことはできません。実行中またはメモリに読み込まれている場合は、先に停止します。共有添付ファイルとワークスペースのファイルは削除されません。",
        "dialog.running": "この会話は実行中です。続行すると現在の作業を停止します。",
        "dialog.cancel": "キャンセル",
        "dialog.confirm": "完全に削除",
        "dialog.deleting": "削除中…",
        "dialog.close": "閉じる",
        "toast.deleted": "会話を完全に削除しました",
        "toast.deletedWithWarnings": "削除しました（{count} 件のキャッシュ整理は完了しませんでした）",
        "error.notFound": "この会話はすでに存在しません。",
        "error.unsupported": "通常の会話のみ削除できます。",
        "error.live": "メモリ内の会話を安全に停止できませんでした。DeepSeek Harness を完全に終了して再起動してから、もう一度お試しください。",
        "error.noConnection": "ローカルの Host に接続できません。DeepSeek Harness が実行中か確認してください。",
        "error.generic": "会話を削除できませんでした。後でもう一度お試しください。",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "es": {
        "menu.deleteSession": "Eliminar conversación…",
        "dialog.title": "¿Eliminar esta conversación de forma permanente?",
        "dialog.desc": "Se eliminarán de forma permanente el registro de «{title}» y su caché derivada. No se puede deshacer. Si está en ejecución o cargada en memoria, se detendrá primero. Los archivos adjuntos compartidos y los archivos del espacio de trabajo no se eliminan.",
        "dialog.running": "Esta conversación está en ejecución. Si continúa, se detendrá su trabajo actual.",
        "dialog.cancel": "Cancelar",
        "dialog.confirm": "Eliminar definitivamente",
        "dialog.deleting": "Eliminando…",
        "dialog.close": "Cerrar",
        "toast.deleted": "Conversación eliminada permanentemente",
        "toast.deletedWithWarnings": "Eliminada, pero {count} tareas de limpieza de caché no terminaron",
        "error.notFound": "Esta conversación ya no existe.",
        "error.unsupported": "Aquí solo se pueden eliminar conversaciones normales.",
        "error.live": "No se pudo detener la conversación de forma segura. Reinicia DeepSeek Harness y vuelve a intentarlo.",
        "error.noConnection": "No se puede conectar con el Host local. ¿DeepSeek Harness sigue en ejecución?",
        "error.generic": "No se pudo eliminar la conversación. Inténtalo de nuevo más tarde.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "fr": {
        "menu.deleteSession": "Supprimer la conversation…",
        "dialog.title": "Supprimer définitivement cette conversation ?",
        "dialog.desc": "Le journal et le cache dérivé de « {title} » seront supprimés définitivement. Action irréversible. Si elle est en cours d’exécution ou chargée en mémoire, elle sera d’abord arrêtée. Les pièces jointes partagées et les fichiers de l’espace de travail ne sont pas supprimés.",
        "dialog.running": "Cette conversation est en cours d’exécution. Continuer arrêtera son travail en cours.",
        "dialog.cancel": "Annuler",
        "dialog.confirm": "Supprimer définitivement",
        "dialog.deleting": "Suppression…",
        "dialog.close": "Fermer",
        "toast.deleted": "Conversation supprimée définitivement",
        "toast.deletedWithWarnings": "Supprimée, mais {count} tâches de nettoyage du cache ne sont pas terminées",
        "error.notFound": "Cette conversation n’existe plus.",
        "error.unsupported": "Seules les conversations ordinaires peuvent être supprimées ici.",
        "error.live": "Impossible d’arrêter la conversation en toute sécurité. Redémarrez DeepSeek Harness puis réessayez.",
        "error.noConnection": "Impossible de joindre le Host local. DeepSeek Harness est-il toujours en cours d’exécution ?",
        "error.generic": "Impossible de supprimer la conversation. Réessayez plus tard.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "de": {
        "menu.deleteSession": "Unterhaltung löschen…",
        "dialog.title": "Diese Unterhaltung endgültig löschen?",
        "dialog.desc": "Das Protokoll und der abgeleitete Cache von „{title}“ werden endgültig gelöscht. Dies kann nicht rückgängig gemacht werden. Läuft sie noch oder ist sie im Speicher geladen, wird sie zuerst gestoppt. Gemeinsame Anhänge und Dateien im Arbeitsbereich werden nicht gelöscht.",
        "dialog.running": "Diese Unterhaltung läuft. Wenn Sie fortfahren, wird die aktuelle Arbeit zuerst gestoppt.",
        "dialog.cancel": "Abbrechen",
        "dialog.confirm": "Endgültig löschen",
        "dialog.deleting": "Wird gelöscht…",
        "dialog.close": "Schließen",
        "toast.deleted": "Unterhaltung endgültig gelöscht",
        "toast.deletedWithWarnings": "Gelöscht, aber {count} Cache-Bereinigungsaufgaben wurden nicht abgeschlossen",
        "error.notFound": "Diese Unterhaltung existiert nicht mehr.",
        "error.unsupported": "Hier können nur normale Unterhaltungen gelöscht werden.",
        "error.live": "Die Unterhaltung konnte nicht sicher gestoppt werden. Beenden Sie DeepSeek Harness vollständig, starten Sie es neu und versuchen Sie es erneut.",
        "error.noConnection": "Der lokale Host ist nicht erreichbar. Läuft DeepSeek Harness noch?",
        "error.generic": "Die Unterhaltung konnte nicht gelöscht werden. Versuchen Sie es später erneut.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "ru": {
        "menu.deleteSession": "Удалить диалог…",
        "dialog.title": "Удалить этот диалог навсегда?",
        "dialog.desc": "Журнал и производный кэш диалога «{title}» будут удалены навсегда. Это действие необратимо. Если диалог выполняется или загружен в память, он сначала будет остановлен. Общие вложения и файлы рабочей области не удаляются.",
        "dialog.running": "Диалог выполняется. Продолжение сначала остановит текущую работу.",
        "dialog.cancel": "Отмена",
        "dialog.confirm": "Удалить навсегда",
        "dialog.deleting": "Удаление…",
        "dialog.close": "Закрыть",
        "toast.deleted": "Диалог удалён навсегда",
        "toast.deletedWithWarnings": "Удалён, но не завершено задач очистки кэша: {count}",
        "error.notFound": "Этот диалог больше не существует.",
        "error.unsupported": "Здесь можно удалять только обычные диалоги.",
        "error.live": "Не удалось безопасно остановить диалог. Полностью закройте и снова откройте DeepSeek Harness, затем повторите попытку.",
        "error.noConnection": "Не удаётся подключиться к локальному Host. DeepSeek Harness ещё запущен?",
        "error.generic": "Не удалось удалить диалог. Повторите попытку позже.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      },
      "pt": {
        "menu.deleteSession": "Excluir conversa…",
        "dialog.title": "Excluir esta conversa permanentemente?",
        "dialog.desc": "O registro da conversa “{title}” e o cache derivado serão excluídos permanentemente. Não é possível desfazer. Se estiver em execução ou carregada na memória, ela será interrompida primeiro. Anexos compartilhados e arquivos do espaço de trabalho não são excluídos.",
        "dialog.running": "Esta conversa está em execução. Se continuar, o trabalho atual será interrompido.",
        "dialog.cancel": "Cancelar",
        "dialog.confirm": "Excluir permanentemente",
        "dialog.deleting": "Excluindo…",
        "dialog.close": "Fechar",
        "toast.deleted": "Conversa excluída permanentemente",
        "toast.deletedWithWarnings": "Excluída, mas {count} tarefas de limpeza de cache não foram concluídas",
        "error.notFound": "Esta conversa não existe mais.",
        "error.unsupported": "Apenas conversas comuns podem ser excluídas aqui.",
        "error.live": "Não foi possível interromper a conversa com segurança. Feche e reabra o DeepSeek Harness e tente novamente.",
        "error.noConnection": "Não é possível conectar ao Host local. O DeepSeek Harness ainda está em execução?",
        "error.generic": "Não foi possível excluir a conversa. Tente novamente mais tarde.",
        "dialog.checking": "Checking related child sessions…",
        "dialog.cascade": "This will also delete {count} agent child session(s) ({running} running).",
        "dialog.cascadeNoRunning": "This will also delete {count} agent child session(s).",
        "dialog.forksKept": "{count} ordinary fork child session(s) will be kept.",
        "toast.deferred": "Deleted; files of {count} session(s) will be removed on the next start.",
        "toast.deferredZero": "Deleted; remaining files will be removed on the next start.",
        "toast.alreadyGone": "This conversation no longer exists; the list has been refreshed.",
        "error.listFailed": "Could not read the session list; deletion was cancelled. Please retry.",
        "error.partial": "Some files could not be removed; restart the app and retry.",
        "error.forbidden": "Request refused (cross-site protection).",
        "error.hasChildren": "This session still has {count} child session(s) that could not be handled; deletion cancelled.",
        "error.network": "Request failed: {message}"
      }
    };
    const CURRENT_SESSION_KEY = "dsh.sessions.current";

    const CSS = `
.dsh-local-delete-root{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
.dsh-local-delete-mask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.32));backdrop-filter:var(--dsw-mask-blur,blur(2px))}
.dsh-local-delete-dialog{position:relative;z-index:1;box-sizing:border-box;width:min(408px,100%);max-height:calc(100vh - 48px);overflow:auto;padding:24px;border-radius:12px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent,0 12px 32px rgba(0,0,0,.2));font-family:inherit}
.dsh-local-delete-title{margin:0 0 12px;padding-right:28px;font-size:16px;line-height:24px;font-weight:500}
.dsh-local-delete-desc{margin:0;font-size:14px;line-height:22px;white-space:pre-wrap;overflow-wrap:anywhere}
.dsh-local-delete-status{margin:12px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dsh-local-delete-error{margin:12px 0 0;padding:8px 10px;border:1px solid var(--dsw-alias-state-error-primary);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-state-error-primary);font-size:13px;line-height:20px;overflow-wrap:anywhere}
.dsh-local-delete-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:20px}
.dsh-local-delete-button{height:32px;padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer}
.dsh-local-delete-button:hover:not(:disabled){background:var(--dsw-alias-bg-base)}
.dsh-local-delete-button:focus-visible,.dsh-local-delete-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-local-delete-button:disabled,.dsh-local-delete-close:disabled{opacity:.5;cursor:default}
.dsh-local-delete-button.danger{color:var(--dsw-alias-state-error-primary)}
.dsh-local-delete-close{position:absolute;top:14px;right:14px;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:20px;line-height:1;cursor:pointer}
.dsh-local-delete-close:hover:not(:disabled){background:var(--dsw-alias-bg-base)}
@media (prefers-reduced-motion:no-preference){.dsh-local-delete-root{animation:dshLocalDeleteFade .12s ease-out}}
@keyframes dshLocalDeleteFade{from{opacity:0}to{opacity:1}}
`;

    /**
     * Drop browser-side persisted state that belongs to exactly this session.
     * Global keys that merely mention an id (workspace view preferences) stay.
     * Kept from the upstream plugin's browser-state handling.
     */
    function clearSessionStorage(sessionId) {
      if (typeof sessionId !== "string" || sessionId.length === 0) return;
      try {
        const doomed = [];
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (key === null) continue;
          if (key.endsWith(`session-${sessionId}`) || key.endsWith(`.${sessionId}`)) {
            doomed.push(key);
            continue;
          }
          if (key !== CURRENT_SESSION_KEY) continue;
          let value = "";
          try { value = localStorage.getItem(key) ?? ""; } catch { /* leave unreadable */ }
          if (value === sessionId) { doomed.push(key); continue; }
          try { if (JSON.parse(value) === sessionId) doomed.push(key); } catch { /* raw compare above */ }
        }
        for (const key of doomed) {
          try { localStorage.removeItem(key); } catch { /* keep clearing the rest */ }
        }
      } catch {
        /* storage unavailable: the delete already succeeded on the host */
      }
    }

    return {
      inject: ["slots", "locale", "contextMenus", "sessions"],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, DICTS), "session-delete: dictionaries");

        let pending = null;
        const listeners = new Set();
        const emit = () => { for (const listener of [...listeners]) listener(); };
        const setPending = (next) => {
          pending = typeof next === "function" ? next(pending) : next;
          emit();
        };
        const subscribe = (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        };
        const getSnapshot = () => pending;
        ctx.effect(() => () => { listeners.clear(); pending = null; }, "session-delete: dialog state");

        const timeoutSignal = (ms) =>
          typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
            ? AbortSignal.timeout(ms)
            : undefined;

        const notify = (text, success) => {
          try { ctx.contextMenus.notify?.(text, success); } catch { /* cosmetic */ }
        };

        const refreshList = async () => {
          try { await ctx.sessions.refresh?.(); } catch { /* the next pull converges */ }
        };

        const refocusAfterDelete = () => {
          try {
            const row = document.querySelector('[role="treeitem"][tabindex="0"]')
              ?? document.querySelector('[role="treeitem"]');
            if (row instanceof HTMLElement) row.focus({ preventScroll: true });
          } catch { /* non-browser tests */ }
        };

        const previewFor = async (sessionId) => {
          try {
            const response = await fetch(
              window.location.origin + "/api/session-delete?sessionId=" + encodeURIComponent(sessionId),
              { method: "GET", credentials: "omit", signal: timeoutSignal(10000) },
            );
            const data = await response.json().catch(() => ({}));
            return data && data.ok === true ? data : { ok: false, reason: data?.reason, message: data?.message };
          } catch {
            // Older host / route unavailable: fall back to the plain confirm;
            // the POST below is the authoritative check.
            return { ok: false, reason: "network" };
          }
        };

        const requestDelete = (summary) => {
          const sessionId = summary.id;
          setPending({
            sessionId,
            title: summary.displayTitle || summary.id,
            running: summary.running === true,
            phase: "checking",
            error: null,
            childCount: 0,
            runningChildren: 0,
            forkCount: 0,
          });
          void (async () => {
            const data = await previewFor(sessionId);
            const current = pending;
            if (current === null || current.sessionId !== sessionId || current.phase !== "checking") return;
            if (data.ok === true) {
              if (data.exists !== true) {
                setPending(null);
                clearSessionStorage(sessionId);
                await refreshList();
                notify(t("toast.alreadyGone"), true);
                return;
              }
              setPending(previous => previous === null || previous.sessionId !== sessionId ? previous : {
                ...previous,
                phase: "confirm",
                childCount: Math.max(0, Number(data.subagentChildren) || 0),
                runningChildren: Math.max(0, Number(data.runningChildren) || 0),
                forkCount: Math.max(0, Number(data.forkChildren) || 0),
              });
              return;
            }
            if (data.reason === "invalid-id") {
              setPending(previous => previous === null || previous.sessionId !== sessionId ? previous : {
                ...previous, phase: "confirm", error: t("error.generic"),
              });
              return;
            }
            // Preview failures are non-fatal: allow the plain confirmation and
            // let the POST make the final server-side decision.
            setPending(previous => previous === null || previous.sessionId !== sessionId ? previous : {
              ...previous, phase: "confirm",
            });
          })();
        };

        function DeleteDialog() {
          const state = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
          const open = state !== null;
          const dialogRef = React.useRef(null);
          const returnFocusRef = React.useRef(null);

          React.useEffect(() => {
            if (!open) return undefined;
            returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            const cancel = dialogRef.current ? dialogRef.current.querySelector("[data-local-delete-cancel]") : null;
            if (cancel instanceof HTMLElement) cancel.focus({ preventScroll: true });
            return () => { if (returnFocusRef.current instanceof HTMLElement) returnFocusRef.current.focus(); };
          }, [open]);

          React.useEffect(() => {
            if (!open) return undefined;
            const onKeyDown = (event) => {
              if (event.key === "Escape") {
                if (state.phase === "deleting") return;
                event.preventDefault();
                event.stopPropagation();
                setPending(null);
                return;
              }
              if (event.key !== "Tab" || dialogRef.current === null) return;
              const focusable = [...dialogRef.current.querySelectorAll("button:not([disabled])")];
              if (focusable.length === 0) { event.preventDefault(); return; }
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault(); last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first.focus();
              }
            };
            document.addEventListener("keydown", onKeyDown, true);
            return () => document.removeEventListener("keydown", onKeyDown, true);
          }, [open, state === null ? null : state.phase]);

          if (state === null) return null;
          const checking = state.phase === "checking";
          const deleting = state.phase === "deleting";
          const describedBy = ["local-session-delete-desc", state.error !== null ? "local-session-delete-error" : null]
            .filter(Boolean).join(" ");
          const close = () => { if (!deleting) setPending(null); };

          const dynamic = [];
          if (state.childCount > 0) {
            dynamic.push(state.runningChildren > 0
              ? t("dialog.cascade", { count: state.childCount, running: state.runningChildren })
              : t("dialog.cascadeNoRunning", { count: state.childCount }));
          }
          if (state.forkCount > 0) dynamic.push(t("dialog.forksKept", { count: state.forkCount }));
          const descText = [t("dialog.desc", { title: state.title }), ...dynamic].join(" ");

          const confirm = async () => {
            if (!state || checking || deleting) return;
            const target = state;
            setPending({ ...target, phase: "deleting", error: null });
            try {
              let response;
              try {
                response = await fetch(window.location.origin + "/api/session-delete", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ sessionId: target.sessionId }),
                  credentials: "omit",
                  signal: timeoutSignal(60000),
                });
              } catch (error) {
                setPending(current => current === null || current.sessionId !== target.sessionId ? current : {
                  ...current, phase: "confirm", error: t("error.network", { message: String(error?.message ?? error) }),
                });
                return;
              }
              const data = await response.json().catch(() => ({}));
              if (response.ok && data.ok === true) {
                const deleted = Array.isArray(data.deleted) && data.deleted.length > 0 ? data.deleted : [target.sessionId];
                for (const id of deleted) clearSessionStorage(id);
                setPending(null);
                await refreshList();
                refocusAfterDelete();
                const remaining = Array.isArray(data.remaining) ? data.remaining.length : 0;
                if (data.deferred === true) {
                  notify(remaining > 0 ? t("toast.deferred", { count: remaining }) : t("toast.deferredZero"), false);
                } else {
                  notify(t("toast.deleted"), true);
                }
                return;
              }
              if (data?.reason === "not-found") {
                clearSessionStorage(target.sessionId);
                setPending(null);
                await refreshList();
                refocusAfterDelete();
                notify(t("toast.alreadyGone"), true);
                return;
              }
              let message;
              if (data?.reason === "list-failed") message = t("error.listFailed");
              else if (data?.reason === "has-children") message = t("error.hasChildren", { count: Array.isArray(data.children) ? data.children.length : 0 });
              else if (data?.reason === "partial") message = t("error.partial");
              else if (data?.reason === "forbidden") message = t("error.forbidden");
              else message = data?.message || t("error.generic");
              setPending(current => current === null || current.sessionId !== target.sessionId ? current : {
                ...current, phase: "confirm", error: message,
              });
            } catch (error) {
              setPending(current => current === null || current.sessionId !== target.sessionId ? current : {
                ...current, phase: "confirm", error: t("error.network", { message: String(error?.message ?? error) }),
              });
            }
          };

          return h("div", { className: "dsh-local-delete-root" },
            h("style", { key: "local-session-delete-style" }, CSS),
            h("div", { className: "dsh-local-delete-mask", "aria-hidden": true, onClick: close }),
            h("div", {
              ref: dialogRef,
              className: "dsh-local-delete-dialog",
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": "local-session-delete-title",
              "aria-describedby": describedBy,
              tabIndex: -1,
            },
            h("button", {
              type: "button", className: "dsh-local-delete-close", "aria-label": t("dialog.close"),
              disabled: deleting, onClick: close,
            }, "×"),
            h("h2", { id: "local-session-delete-title", className: "dsh-local-delete-title" }, t("dialog.title")),
            h("p", { id: "local-session-delete-desc", className: "dsh-local-delete-desc" }, descText),
            checking || deleting
              ? h("p", { className: "dsh-local-delete-status", role: "status" }, checking ? t("dialog.checking") : t("dialog.deleting"))
              : null,
            state.error !== null
              ? h("div", { id: "local-session-delete-error", className: "dsh-local-delete-error", role: "alert" }, state.error)
              : null,
            h("div", { className: "dsh-local-delete-footer" },
              h("button", {
                type: "button", className: "dsh-local-delete-button", "data-local-delete-cancel": true,
                disabled: deleting, onClick: close,
              }, t("dialog.cancel")),
              h("button", {
                type: "button", className: "dsh-local-delete-button danger",
                disabled: deleting || checking, "aria-busy": deleting || undefined,
                onClick: () => { void confirm(); },
              }, deleting ? t("dialog.deleting") : t("dialog.confirm")),
            ),
            ),
          );
        }

        ctx.slots.inject("shell.overlay", () => ctx.slots.register({
          name: "shell.overlay", id: "session-delete.dialog",
        }, DeleteDialog));

        function TrashIcon(props) {
          const size = props && props.size ? props.size : 14;
          return h("svg", {
            width: size, height: size, viewBox: "0 0 16 16", fill: "none",
            "aria-hidden": true, focusable: false,
          },
          h("path", {
            d: "M3 4.5h10M6 4.5V3.4c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v1.1M4.3 4.5l.6 7.6c.1.8.7 1.4 1.5 1.4h3.2c.8 0 1.4-.6 1.5-1.4l.6-7.6M6.7 7.1v3.4M9.3 7.1v3.4",
            stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round", strokeLinejoin: "round",
          }));
        }

        ctx.slots.inject("contextMenu.icon", () => ctx.slots.register({
          name: "contextMenu.icon", key: "sessionDelete.trash",
        }, TrashIcon));

        ctx.effect(() => ctx.contextMenus.register({
          id: "sessionDelete.delete",
          target: "session",
          order: 900,
          observe: () => [ctx.sessions.list, ctx.locale],
          resolve: (target) => {
            const list = ctx.sessions.list.getSnapshot();
            const summary = list.byId[target.sessionId];
            if (summary === undefined) return [];
            // Protect the conversation currently in the main view.
            if ((summary.retainedBy && summary.retainedBy.mainView ? summary.retainedBy.mainView : 0) > 0) return [];
            if (summary.blank) return [];
            return [{
              id: "delete-permanently",
              label: t("menu.deleteSession"),
              icon: { key: "sessionDelete.trash" },
              danger: true,
              separatorBefore: true,
              run: () => { requestDelete(summary); },
            }];
          },
        }), "session-delete: session context menu");
      },
    };
  },
});
