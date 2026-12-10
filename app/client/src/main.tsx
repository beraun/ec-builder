import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { LoginScreen } from "./LoginScreen";
import { actionRetryDelay, shouldRetryAction } from "./api";
import { handleCallback, isAuthenticated } from "./auth";
import { LOGIN_REQUERIDO } from "./config";
import { showFailureNotice } from "./platform";
import "./base.css";
import "./theme.css";

// Cliente de consultas de la app (antes el compartido del SDK, con la
// misma política conservadora): una mutación sin `onSuccess`/`onSettled`
// propios invalida todas las consultas al guardar; una mutación sin
// `onError`/`onSettled` propios muestra su fallo como aviso al pie de
// la página, para que un guardado sin manejador nunca sea silencioso.
// Las consultas reintentan solo fallos que el servidor garantiza
// previos a la invocación, con 30 s de frescura y sin reenfoque al
// volver a la ventana.
const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (
        mutation.options.onSuccess === undefined &&
        mutation.options.onSettled === undefined
      ) {
        void queryClient.invalidateQueries();
      } else {
        void queryClient.invalidateQueries({ refetchType: "none" });
      }
    },
    onError: (error, _variables, _context, mutation) => {
      if (
        mutation.options.onError === undefined &&
        mutation.options.onSettled === undefined
      ) {
        showFailureNotice(error);
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: shouldRetryAction,
      retryDelay: actionRetryDelay,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

// Al confirmarse una mutación, las consultas invalidadas e inactivas se
// retiran: al volver a esa vista se espera el dato fresco del servidor
// en vez de hidratar una caché previa al guardado.
queryClient.getMutationCache().subscribe((event) => {
  if (event.type === "updated" && event.action.type === "success") {
    queryClient.removeQueries({
      type: "inactive",
      predicate: (query) => query.state.isInvalidated,
    });
  }
});

// Una consulta invalidada se retira cuando su último observador se va
// (al cambiar de pestaña o de proyecto tras guardar).
queryClient.getQueryCache().subscribe((event) => {
  if (
    event.type === "observerRemoved" &&
    event.query.getObserversCount() === 0 &&
    event.query.state.isInvalidated
  ) {
    queryClient.getQueryCache().remove(event.query);
  }
});

type GatePhase = "checking" | "authenticated" | "anonymous";

/**
 * Puerta de entrada: primero procesa el regreso desde Cognito (si lo
 * hay); con sesión muestra la app y sin sesión, la pantalla de acceso.
 * Se conserva la estructura que la app espera: el proveedor de
 * consultas envolviendo todo y el div raíz con la clase
 * `hatch-space-root` y el atributo `data-hatch-space-root`, de los que
 * cuelgan los estilos de área segura y tamaño de viewport de base.css.
 */
function Gate() {
  const [phase, setPhase] = useState<GatePhase>("checking");
  useEffect(() => {
    let alive = true;
    void (async () => {
      // Sin login requerido (el defecto del paquete), la app entra
      // directo: la autenticación la decide quien la instala.
      if (!LOGIN_REQUERIDO) {
        if (alive) setPhase("authenticated");
        return;
      }
      await handleCallback();
      if (alive) setPhase(isAuthenticated() ? "authenticated" : "anonymous");
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (phase === "checking") {
    return (
      <div
        className="hatch-space-root"
        data-hatch-space-root
        style={{ backgroundColor: "var(--bg)" }}
      />
    );
  }
  if (phase === "anonymous") {
    return (
      <div className="hatch-space-root" data-hatch-space-root>
        <LoginScreen />
      </div>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <div className="hatch-space-root" data-hatch-space-root>
        <App />
      </div>
    </QueryClientProvider>
  );
}

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <Gate />
  </StrictMode>,
);
