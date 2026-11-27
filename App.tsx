import { useEffect, useMemo, useState, type FormEvent } from "react";
import { QRCodeCanvas } from "qrcode.react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "./supabase";

type ResponseRow = {
  id: string;
  overall_rating: number;
  usefulness: string;
  favorite_feature: string;
  ease_of_use: string;
  daily_use: string;
  improvement: string;
  visual_rating: number;
  explanation_rating: number;
  created_at: string;
};

const features = [
  "Conversação com inteligência artificial",
  "Interação por voz",
  "Personalização do assistente",
  "Memória e histórico de conversas",
  "Integração com aplicativos",
];

function Header({ admin = false }: { admin?: boolean }) {
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="brand-mark">⚓</span>
        <span>FRIGATE<span className="brand-light"> FEEDBACK</span></span>
      </a>
      {admin && <span className="admin-label">PAINEL ADMINISTRATIVO</span>}
    </header>
  );
}

function Rating({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div className="rating-wrap" role="radiogroup" aria-label={label}>
      <div className="rating-buttons">
        {[1, 2, 3, 4, 5].map((number) => (
          <button
            type="button"
            key={number}
            className={`rating-button ${value === number ? "selected" : ""}`}
            onClick={() => onChange(number)}
            aria-pressed={value === number}
            aria-label={`${number} de 5`}
          >
            {number}
          </button>
        ))}
      </div>
      <div className="rating-hints"><span>Péssimo</span><span>Excelente</span></div>
    </div>
  );
}

function ChoiceGroup({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="choices">
      {options.map((option) => (
        <label className={`choice ${value === option ? "choice-selected" : ""}`} key={option}>
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span className="custom-radio" />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

function FeedbackPage() {
  const [overall, setOverall] = useState(0);
  const [usefulness, setUsefulness] = useState("");
  const [feature, setFeature] = useState("");
  const [ease, setEase] = useState("");
  const [daily, setDaily] = useState("");
  const [improvement, setImprovement] = useState("");
  const [visual, setVisual] = useState(0);
  const [explanation, setExplanation] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = overall > 0 && usefulness && feature && ease && daily && visual > 0 && explanation > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setError("O sistema ainda não foi configurado. Avise os responsáveis pelo projeto.");
      return;
    }
    if (!canSubmit) {
      setError("Responda todas as perguntas obrigatórias antes de enviar.");
      return;
    }

    setSending(true);
    setError("");

    const { error: insertError } = await supabase.from("feedback_responses").insert({
      overall_rating: overall,
      usefulness,
      favorite_feature: feature,
      ease_of_use: ease,
      daily_use: daily,
      improvement: improvement.trim(),
      visual_rating: visual,
      explanation_rating: explanation,
    });

    setSending(false);

    if (insertError) {
      setError("Não foi possível enviar sua avaliação. Confira a conexão e tente novamente.");
      console.error(insertError);
      return;
    }

    setSent(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (sent) {
    return (
      <div className="page-shell">
        <Header />
        <main className="success-card">
          <div className="success-icon">✓</div>
          <p className="eyebrow">RESPOSTA REGISTRADA</p>
          <h1>Valeu por participar!</h1>
          <p>Sua avaliação foi enviada com sucesso. Ela vai ajudar nossa equipe a melhorar o FRIGATE.</p>
          <a className="button button-primary" href="/">Voltar ao início</a>
          <p className="tiny-note">FRIGATE · Seu assistente, do seu jeito.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Header />
      <main className="form-layout">
        <section className="intro-panel">
          <span className="eyebrow">FEIRA TECNOLÓGICA · ETEC</span>
          <h1>Sua opinião ajuda o <span>FRIGATE</span> a evoluir.</h1>
          <p>Conheça nosso assistente virtual e conte o que achou. Sua avaliação é anônima e leva apenas alguns minutos.</p>
          <div className="intro-meta">
            <span>◉ Avaliação anônima</span>
            <span>◷ 2–3 minutos</span>
          </div>
        </section>

        <form className="survey-card" onSubmit={handleSubmit}>
          <div className="survey-heading">
            <div>
              <p className="eyebrow">FORMULÁRIO DE AVALIAÇÃO</p>
              <h2>Conte pra gente!</h2>
            </div>
            <span className="question-count">8 perguntas</span>
          </div>

          <section className="question">
            <div className="question-title"><span>01</span><h3>O que você achou do FRIGATE?</h3></div>
            <p className="question-help">Avalie sua experiência geral com o projeto.</p>
            <Rating value={overall} onChange={setOverall} label="Avaliação geral" />
          </section>

          <section className="question">
            <div className="question-title"><span>02</span><h3>Você considera o FRIGATE útil?</h3></div>
            <ChoiceGroup name="usefulness" value={usefulness} onChange={setUsefulness} options={["Sim, muito!", "Sim, poderia ser útil.", "Talvez.", "Não muito."]} />
          </section>

          <section className="question">
            <div className="question-title"><span>03</span><h3>Qual funcionalidade mais chamou sua atenção?</h3></div>
            <ChoiceGroup name="feature" value={feature} onChange={setFeature} options={features} />
          </section>

          <section className="question">
            <div className="question-title"><span>04</span><h3>O que você achou da facilidade de utilização?</h3></div>
            <ChoiceGroup name="ease" value={ease} onChange={setEase} options={["Muito fácil", "Fácil", "Regular", "Difícil"]} />
          </section>

          <section className="question">
            <div className="question-title"><span>05</span><h3>Você utilizaria um assistente como o FRIGATE no seu dia a dia?</h3></div>
            <ChoiceGroup name="daily" value={daily} onChange={setDaily} options={["Com certeza!", "Talvez.", "Não."]} />
          </section>

          <section className="question">
            <div className="question-title"><span>06</span><h3>O que podemos melhorar?</h3></div>
            <p className="question-help">Deixe uma sugestão ou comentário. Esta pergunta é opcional.</p>
            <textarea
              className="textarea"
              value={improvement}
              onChange={(event) => setImprovement(event.target.value)}
              placeholder="Escreva sua opinião aqui..."
              maxLength={1200}
              rows={4}
            />
          </section>

          <section className="question">
            <div className="question-title"><span>07</span><h3>Como você avalia o visual do nosso projeto?</h3></div>
            <p className="question-help">Considere a aparência da interface e a identidade visual.</p>
            <Rating value={visual} onChange={setVisual} label="Avaliação do visual" />
          </section>

          <section className="question">
            <div className="question-title"><span>08</span><h3>O que você achou da nossa explicação?</h3></div>
            <p className="question-help">Considere a clareza e a forma como apresentamos o projeto.</p>
            <Rating value={explanation} onChange={setExplanation} label="Avaliação da explicação" />
          </section>

          {error && <div className="error-message" role="alert">{error}</div>}
          {!supabaseConfigured && <div className="error-message">Configuração do Supabase pendente. O formulário ainda não pode receber respostas.</div>}

          <button className="button button-primary submit-button" type="submit" disabled={sending || !supabaseConfigured}>
            {sending ? "Enviando avaliação..." : "Enviar avaliação"}
            <span>→</span>
          </button>
          <p className="privacy-note">Suas respostas são anônimas. Não solicitamos dados pessoais.</p>
        </form>
      </main>
      <footer className="footer">FRIGATE FEEDBACK </footer>
    </div>
  );
}

function AdminLogin({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
       try {
      await onLogin(email, password);
    } catch (error) {
      console.error("Erro no login:", error);

      setError(
        error instanceof Error
          ? `Erro de autenticação: ${error.message}`
          : "Não foi possível realizar o login."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell admin-shell">
      <Header admin />
      <main className="login-card">
        <div className="login-symbol">⚓</div>
        <p className="eyebrow">ÁREA RESTRITA</p>
        <h1>Painel administrativo</h1>
        <p className="muted">Entre com a conta dos criadores do FRIGATE para visualizar as avaliações.</p>
        <form onSubmit={submit} className="login-form">
          <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="seu@email.com" /></label>
          <label>Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Sua senha" /></label>
          {error && <div className="error-message">{error}</div>}
          <button className="button button-primary" disabled={loading}>{loading ? "Entrando..." : "Entrar no painel"}</button>
        </form>
        <a className="back-link" href="/">← Voltar para o formulário</a>
      </main>
    </div>
  );
}

function MetricCard({ title, value, detail }: { title: string; value: string; detail: string }) {
  return <article className="metric-card"><p>{title}</p><strong>{value}</strong><span>{detail}</span></article>;
}

function BarList({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <section className="dashboard-card">
      <h3>{title}</h3>
      {rows.length === 0 ? <p className="muted">Ainda não há respostas.</p> : rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <div className="bar-label"><span>{row.label}</span><b>{row.count}</b></div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${total ? (row.count / total) * 100 : 0}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

function Dashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [responses, setResponses] = useState<ResponseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [lastUpdate, setLastUpdate] = useState(new Date());

  async function loadResponses() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("feedback_responses")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      setLoadError("Não foi possível carregar as avaliações. Verifique se o SQL foi executado e se este usuário está autenticado.");
      console.error(error);
    } else {
      setResponses((data ?? []) as ResponseRow[]);
      setLoadError("");
      setLastUpdate(new Date());
    }
    setLoading(false);
  }

  useEffect(() => {
    void loadResponses();
    if (!supabase) return;

    const channel = supabase
      .channel("frigate-feedback-live")
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "feedback_responses",
      }, (payload) => {
        const newResponse = payload.new as ResponseRow;
        setResponses((current) => {
          if (current.some((item) => item.id === newResponse.id)) return current;
          return [newResponse, ...current];
        });
        setLastUpdate(new Date());
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") {
          console.error("Não foi possível conectar ao canal Realtime.");
        }
      });

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, []);

  const average = (key: "overall_rating" | "visual_rating" | "explanation_rating") => {
    if (!responses.length) return "—";
    const result = responses.reduce((sum, item) => sum + item[key], 0) / responses.length;
    return result.toFixed(1).replace(".", ",");
  };

  const featureRows = useMemo(() => {
    const counts = new Map<string, number>();
    responses.forEach((item) => counts.set(item.favorite_feature, (counts.get(item.favorite_feature) ?? 0) + 1));
    return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  }, [responses]);

  const overallRows = useMemo(() => [5, 4, 3, 2, 1].map((rating) => ({
    label: `${rating} ${rating === 1 ? "estrela" : "estrelas"}`,
    count: responses.filter((item) => item.overall_rating === rating).length,
  })), [responses]);

  const comments = responses.filter((item) => item.improvement.trim());

  return (
    <div className="page-shell dashboard-shell">
      <Header admin />
      <main className="dashboard-main">
        <div className="dashboard-heading">
          <div><p className="eyebrow">VISÃO GERAL</p><h1>Olá, equipe FRIGATE!</h1><p className="muted">Acompanhe o que os visitantes estão achando do projeto.</p></div>
          <div className="dashboard-actions">
            <span className="live-status"><i /> Ao vivo</span>
            <button className="button button-outline" onClick={onLogout}>Sair</button>
          </div>
        </div>

        <section className="qr-card">
          <div>
            <p className="eyebrow">DIVULGUE SUA AVALIAÇÃO</p>
            <h2>Convide os visitantes a participar</h2>
            <p>Este QR Code abre o formulário público. Você pode imprimi-lo ou deixá-lo aberto em uma tela no stand.</p>
            <a className="text-link" href={window.location.origin} target="_blank" rel="noreferrer">Abrir formulário ↗</a>
          </div>
          <div className="qr-frame"><QRCodeCanvas value={window.location.origin} size={150} level="H" includeMargin /></div>
        </section>

        {loadError && <div className="error-message">{loadError}</div>}

        <div className="metrics-grid">
          <MetricCard title="AVALIAÇÕES RECEBIDAS" value={String(responses.length)} detail="Total de participantes" />
          <MetricCard title="NOTA GERAL" value={average("overall_rating")} detail="De 5 pontos" />
          <MetricCard title="AVALIAÇÃO DO VISUAL" value={average("visual_rating")} detail="De 5 pontos" />
          <MetricCard title="AVALIAÇÃO DA EXPLICAÇÃO" value={average("explanation_rating")} detail="De 5 pontos" />
        </div>

        <div className="dashboard-grid">
          <BarList title="Distribuição das notas gerais" rows={overallRows} />
          <BarList title="Funcionalidades favoritas" rows={featureRows} />
        </div>

        <section className="dashboard-card responses-card">
          <div className="section-heading"><div><h2>Comentários dos visitantes</h2><p className="muted">Sugestões deixadas no formulário.</p></div><span className="count-pill">{comments.length}</span></div>
          {comments.length === 0 ? <p className="empty-state">Nenhum comentário recebido ainda.</p> : comments.map((item) => (
            <article className="comment-item" key={item.id}>
              <p>{item.improvement}</p>
              <span>{new Date(item.created_at).toLocaleString("pt-BR")}</span>
            </article>
          ))}
        </section>

        <section className="dashboard-card responses-card">
          <div className="section-heading"><div><h2>Respostas individuais</h2><p className="muted">Avaliações completas recebidas.</p></div><span className="count-pill">{responses.length}</span></div>
          {loading ? <p className="empty-state">Carregando avaliações...</p> : responses.length === 0 ? <p className="empty-state">As avaliações aparecerão aqui assim que os visitantes enviarem o formulário.</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Data</th><th>Geral</th><th>Utilidade</th><th>Funcionalidade favorita</th><th>Facilidade</th><th>Usaria?</th><th>Visual</th><th>Explicação</th></tr></thead>
                <tbody>{responses.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.created_at).toLocaleString("pt-BR")}</td>
                    <td><b>{item.overall_rating}/5</b></td>
                    <td>{item.usefulness}</td>
                    <td>{item.favorite_feature}</td>
                    <td>{item.ease_of_use}</td>
                    <td>{item.daily_use}</td>
                    <td>{item.visual_rating}/5</td>
                    <td>{item.explanation_rating}/5</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
        <p className="update-note">● Atualização em tempo real · Última atualização: {lastUpdate.toLocaleTimeString("pt-BR")}</p>
      </main>
      <footer className="footer">FRIGATE FEEDBACK <span>·</span> ÁREA DOS CRIADORES · {session.user.email}</footer>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(window.location.pathname === "/admin");

  useEffect(() => {
    if (window.location.pathname !== "/admin" || !supabase) {
      setCheckingSession(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function login(email: string, password: string) {
    if (!supabase) throw new Error("Supabase não configurado");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function logout() {
    await supabase?.auth.signOut();
    setSession(null);
  }

  if (window.location.pathname !== "/admin") return <FeedbackPage />;

  if (!supabaseConfigured) {
    return <div className="page-shell"><Header admin /><main className="login-card"><h1>Configuração pendente</h1><p>Configure as variáveis do Supabase seguindo o README do projeto.</p></main></div>;
  }
  if (checkingSession) return <div className="loading-screen">Carregando painel...</div>;
  return session ? <Dashboard session={session} onLogout={() => void logout()} /> : <AdminLogin onLogin={login} />;
}
